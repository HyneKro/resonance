# Constellation sky

The local edition renders the procedural sky on both platforms. Keep skyTexture set to null in the distributed module. Matching this file against the checked-in source is part of package verification.

Earlier packages used a panorama from Space Skybox Collection 4 by Makemake. Private files under .private/skybox stay outside the source and build. The historical skybox helper is disconnected from the release scripts. Do not copy the panorama into a source or binary release.
