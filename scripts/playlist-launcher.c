/* CPython's normal CLI, packaged as a native executable for Android. */
extern int Py_BytesMain(int argc, char **argv);
int main(int argc, char **argv) {
    return Py_BytesMain(argc, argv);
}
