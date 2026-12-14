package music.resonance.mobile;

import android.os.Build;
import android.system.Os;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.regex.*;
import org.json.JSONObject;

/** Runs only the fixed Python entry point distributed with this signed app.
 * A process per request keeps downloads cancellable and separate from playback.
 */
final class DownloaderTools {
    static final String VERSION="2026.12.12";
    static final class Request {
        final String target;
        final List<String> options=new ArrayList<>();
        Request(String target){this.target=target;}
        void addOption(String... parts){Collections.addAll(options,parts);}
    }
    static final class Result {
        private final String output,errors;
        Result(String output,String errors){this.output=output;this.errors=errors;}
        String getOut(){return output;}
        String getErr(){return errors;}
    }
    interface Progress {void update(float percent);}
    static final class Failed extends IOException {Failed(String message){super(message);}}
    private final ResonanceApp app;
    private final File home,lib;
    private final ConcurrentMap<String,Process> running=new ConcurrentHashMap<>();
    private boolean ready;
    private static final Pattern PERCENT=Pattern.compile("RESONANCE_PROGRESS\\s+([0-9.]+)%");

    DownloaderTools(ResonanceApp app){
        this.app=app;
        home=new File(app.getNoBackupFilesDir(),"playlist-runtime");
        lib=new File(app.getApplicationInfo().nativeLibraryDir);
    }

    private InputStream asset(String name)throws IOException{return app.getAssets().open("playlist/"+name);}

    private String text(String name)throws IOException{
        try(BufferedReader br=new BufferedReader(new InputStreamReader(asset(name),StandardCharsets.UTF_8))){
            StringBuilder result=new StringBuilder();String line;
            while((line=br.readLine())!=null)result.append(line);
            return result.toString();
        }
    }

    private void install(JSONObject checks,String assetName,File target)throws Exception{
        Files.createDirectories(target.toPath().getParent());
        Path tmp=Files.createTempFile(target.toPath().getParent(),"install-",".tmp");
        try{
            try(InputStream in=asset(assetName);OutputStream out=Files.newOutputStream(tmp)){
                if(!checks.getString(assetName).equals(FileCopies.transfer(in,out,()->false)))
                    throw new IOException("Bundled playlist runtime integrity check failed.");
            }
            if(!tmp.toFile().setReadOnly())throw new IOException("Could not protect runtime files.");
            Files.move(tmp,target.toPath(),StandardCopyOption.ATOMIC_MOVE,StandardCopyOption.REPLACE_EXISTING);
        }finally{Files.deleteIfExists(tmp);}
    }

    synchronized void initialize()throws Exception{
        if(ready)return;
        if(!new File(lib,"libplaylist.so").canExecute()||!new File(lib,"libqjs.so").canExecute())
            throw new IOException("Missing Android playlist runtime. Reinstall this APK as an update.");
        JSONObject checks=new JSONObject(text("checks.json"));
        install(checks,"stdlib.zip",new File(home,"lib/python314.zip"));
        install(checks,"roots.crt",new File(home,"roots.crt"));
        install(checks,"yt-dlp",new File(home,"yt-dlp"));
        String arch=Build.SUPPORTED_64_BIT_ABIS[0].equals("x86_64")?"x86_64":"aarch64";
        String config=text(arch+".txt").trim();
        if(!config.matches("_sysconfigdata_[\\w-]+\\.py"))throw new IOException("Invalid Python configuration.");
        File modules=new File(home,"lib/python3.14/lib-dynload");
        Files.createDirectories(modules.toPath());
        install(checks,arch+".py",new File(modules,config));
        // Keep executable modules in the signed native library directory. The private
        // links let CPython discover them by their original extension module names.
        File[] nativeFiles=lib.listFiles((dir,name)->name.matches("librespy_[A-Za-z0-9_]+\\.so"));
        if(nativeFiles==null||nativeFiles.length==0)throw new IOException("Missing Python modules.");
        for(File f:nativeFiles){
            File link=new File(modules,f.getName().substring("librespy_".length()));
            Files.deleteIfExists(link.toPath());
            Os.symlink(f.getAbsolutePath(),link.getAbsolutePath());
        }
        checkVersion();
        ready=true;
    }

    private void checkVersion()throws Exception{
        if(!execute(new Request("--version"),"version",null).getOut().trim().equals(VERSION))
            throw new IOException("Unable to verify the bundled playlist engine.");
        app.library.setting("downloadTools",Json.object("version",VERSION,"bundledVersion",VERSION,"checkedAt",System.currentTimeMillis()));
    }

    void cancel(String id){
        Process process=running.get(id);
        if(process!=null)process.destroyForcibly();
    }

    private static String read(InputStream stream,Progress progress,int max)throws IOException{
        StringBuilder text=new StringBuilder();
        try(BufferedReader input=new BufferedReader(new InputStreamReader(stream,StandardCharsets.UTF_8))){
            String line;
            while((line=input.readLine())!=null){
                if(text.length()+line.length()>max)throw new IOException("Playlist response too large.");
                if(progress!=null){
                    Matcher m=PERCENT.matcher(line);
                    if(m.find()){progress.update(Float.parseFloat(m.group(1)));continue;}
                }
                text.append(line).append('\n');
            }
        }
        return text.toString();
    }

    Result execute(Request request,String id,Progress progress)throws Exception{
        List<String> command=new ArrayList<>(Arrays.asList(new File(lib,"libplaylist.so").getPath(),
            "-X","utf8","-P","-B","-S",new File(home,"yt-dlp").getPath(),"--ignore-config",
            "--no-plugin-dirs","--no-colors","--no-js-runtimes","--js-runtimes","quickjs:"+new File(lib,"libqjs.so")));
        command.addAll(request.options);
        if(progress!=null)Collections.addAll(command,"--newline","--progress-template","download:RESONANCE_PROGRESS %(progress._percent_str)s");
        if(request.target.equals("--version"))command.add("--version");
        else Collections.addAll(command,"--",request.target);
        ProcessBuilder pb=new ProcessBuilder(command).directory(home);
        Map<String,String> env=pb.environment();
        env.put("HOME",home.getAbsolutePath());
        env.put("LD_LIBRARY_PATH",lib.getAbsolutePath());
        env.put("PYTHONHOME",home.getAbsolutePath());
        env.remove("PYTHONPATH");
        env.put("PYTHONNOUSERSITE","1");
        env.put("TMPDIR",app.getCacheDir().getAbsolutePath());
        env.put("SSL_CERT_FILE",new File(home,"roots.crt").getAbsolutePath());
        Process process=pb.start();
        if(running.putIfAbsent(id,process)!=null){process.destroyForcibly();throw new IOException("Playlist is busy.");}
        ExecutorService drains=Executors.newFixedThreadPool(2);
        try{
            process.getOutputStream().close();
            Future<String> out=drains.submit(()->{try{return read(process.getInputStream(),progress,48_000_000);}catch(Exception e){process.destroyForcibly();throw e;}});
            Future<String> err=drains.submit(()->{try{return read(process.getErrorStream(),progress,1_000_000);}catch(Exception e){process.destroyForcibly();throw e;}});
            if(!process.waitFor(progress==null?180:7200,TimeUnit.SECONDS))throw new Failed("Playlist request timed out.");
            String output=out.get(10,TimeUnit.SECONDS),error=err.get(10,TimeUnit.SECONDS);
            if(process.exitValue()!=0)throw new Failed(error.isEmpty()?"Playlist request failed.":error.substring(Math.max(0,error.length()-4000)));
            return new Result(output,error);
        }finally{
            running.remove(id,process);
            if(process.isAlive())process.destroyForcibly();
            drains.shutdownNow();
        }
    }
}
