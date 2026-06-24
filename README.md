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

Watch the agent use your `todo` tool to manage its state dynamically!
