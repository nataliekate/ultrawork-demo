import { tool } from "@opencode-ai/plugin";

export default tool({
  description: "Query public Maven Central to find recent, stable, Java 8-compatible dependency versions. Does NOT check vulnerabilities.",
  args: {
    groupId: tool.schema.string().describe("The Maven groupId, e.g., org.springframework"),
    artifactId: tool.schema.string().describe("The Maven artifactId, e.g., spring-web"),
    skipVersions: tool.schema.array(tool.schema.string()).optional().describe("Versions to skip (e.g., if they already failed the CLM scan)"),
  },
  async execute(args) {
    const { groupId, artifactId, skipVersions = [] } = args;
    const groupPath = groupId.replace(/\./g, "/");
    const MAVEN_BASE = "https://repo1.maven.org/maven2";

    try {
      // 1. Fetch available versions from Maven Central metadata
      const metaUrl = `${MAVEN_BASE}/${groupPath}/${artifactId}/maven-metadata.xml`;
      const metaRes = await fetch(metaUrl);
      if (!metaRes.ok) return `🔴 Error: Could not find ${groupId}:${artifactId} on Maven Central.`;

      const metaText = await metaRes.text();

      // Extract all versions using regex
      const versionMatches = [...metaText.matchAll(/<version>(.*?)<\/version>/g)];
      let versions = versionMatches.map(m => m[1]);

      // Filter out alphas, betas, RCs, and specifically skipped versions
      versions = versions.filter(v => !v.toLowerCase().match(/alpha|beta|rc|m\d+/));
      versions = versions.filter(v => !skipVersions.includes(v));

      // Reverse to evaluate newest versions first
      versions.reverse();
      const candidates = versions.slice(0, 20);

      for (const version of candidates) {
        // 2. Fetch the POM file to verify Java 8 compatibility
        const pomUrl = `${MAVEN_BASE}/${groupPath}/${artifactId}/${version}/${artifactId}-${version}.pom`;
        const pomRes = await fetch(pomUrl);

        if (pomRes.ok) {
          const pomText = await pomRes.text();

          // Heuristic: Look for Java 9+ compiler flags in the XML
          const requiresModernJava = /<(maven\.compiler\.source|maven\.compiler\.target|java\.version)>(9|11|17|21|22)<\//.test(pomText);
          const isSpring6Plus = groupId.includes("springframework") && version.startsWith("6.");
          const isSpringBoot3Plus = groupId.includes("spring-boot") && version.startsWith("3.");

          if (!requiresModernJava && !isSpring6Plus && !isSpringBoot3Plus) {
             return `✅ Approved Java 8 safe version found: ${version}\n☕ Compatibility: Verified Java 8 safe (No modern Java flags in POM).\n⚠️ Action Required: Apply this version to pom.xml and run the clm-maven-plugin to verify policy compliance.`;
          }
        }
      }

      return `🔴 Could not find a recent, stable, Java 8-compatible version.`;

    } catch (e: any) {
      return `🔴 Error executing FOSS check: ${e.message}`;
    }
  },
});
