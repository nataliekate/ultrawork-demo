# Ultrawork-Lite Demo Bundle

Welcome to the OpenCode Orchestrator Demo! This bundle contains everything you need to run a self-healing, multi-agent loop on your local machine.

## Setup Instructions
1. Unzip this folder into the root of your test project.
2. It will automatically create the `.opencode/` directory containing your custom tool and agent profile.

## Running the Demo
1. Open your terminal in this directory and start OpenCode.
2. Switch to the Orchestrator persona by typing: `@orchestrator`
3. Give it a complex task. For example:
   > "Create a python script that parses a CSV file. Then write a test file for it. Run the tests. If they fail, fix the bugs."

### Java 8 FOSS Auto-Remediation Demo
To test the Java feature:
1. Provide the agent with a legacy `pom.xml` containing `spring-web` version `4.3.0` and a `maven.compiler.source` of `1.8`.
2. Ask the agent to build the project and fix quarantined dependencies.
3. Watch it hit the simulated quarantine. It will use the `foss_helper` tool to find a Java 8-safe version (avoiding Spring 6.x), update the `pom.xml`, and then execute the `clm-maven-plugin` via the terminal.
4. If the `clm-maven-plugin` flags the new version, the agent will loop, add the bad version to `skipVersions`, and try the next one until the CLM scan passes!
