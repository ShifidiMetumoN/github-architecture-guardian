# Architecture Guardian

Architecture Guardian is an automated code review tool designed to enforce architectural rules, prevent structural erosion, and manage technical debt in large-scale TypeScript/JavaScript repositories.

## Problem Statement

As software projects grow, maintaining architectural integrity becomes increasingly difficult. Developers inadvertently introduce circular dependencies, bypass defined layers, or violate module boundaries. Manual code reviews are often insufficient to catch these subtle structural issues, leading to "architectural drift" and increased maintenance costs.

## Solution

Architecture Guardian integrates directly into the Pull Request workflow. It parses the codebase using the TypeScript Compiler API to build a precise dependency graph, evaluating it against a defined set of architectural rules. It distinguishes between existing technical debt (baseline) and new violations (drift), ensuring that the codebase improves over time.

## Key Features

- **Dependency Validation**: Enforces strict module boundaries and layered architecture constraints.
- **Circular Dependency Detection**: Identifies and prevents cycles in the dependency graph.
- **Drift Detection**: Compares current state against a known baseline to flag only *new* violations.
- **AI-Powered Explanations**: Leverages Large Language Models (DeepSeek, OpenAI) to provide context-aware explanations and refactoring suggestions for detected violations. from "Why is this wrong?" to "How do I fix it?".
- **Clean Architecture**: Built on Clean Architecture principles, ensuring testability and extensibility.

## Architecture

The system follows a strict Clean Architecture pattern:

- **Domain**: Core entities (`RuleViolation`, `DependencyGraph`) and business rules. Dependency-free.
- **Application**: Orchestrators (`ReviewOrchestrator`) and Use Cases (`ReviewPullRequest`).
- **Infrastructure**: Concrete implementations (GitHub API, AST Analyzers, AI Providers).
- **Interfaces**: Presenters and Controllers.

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm

### Installation

```bash
git clone https://github.com/organization/architecture-guardian.git
cd architecture-guardian
npm install
```

### Building

```bash
npm run build
```

### Testing

```bash
npm test
```

## Configuration

The application is configured via environment variables.

### AI Integration

To enable AI explanations for architectural violations, configure the following variables:

| Variable | Description |
| :--- | :--- |
| `AI_PROVIDER` | The AI provider to use. Supported values: `deepseek`, `openai`, `mock`. Defaults to `mock`. |
| `AI_API_KEY` | Your API key for the selected provider. |
| `AI_MODEL` | (Optional) The specific model to use (e.g., `deepseek-chat`, `gpt-4`). |
| `AI_BASE_URL` | (Optional) Override the base URL for the API. |

### Example Configuration (DeepSeek)

```bash
export AI_PROVIDER=deepseek
export AI_API_KEY=sk-your-deepseek-key
export AI_MODEL=deepseek-chat
```

## Usage

Architecture Guardian is designed to run as a GitHub App or Action.

1. **Configure Rules**: Create a `guardian.yml` file in your repository root defining your architectural boundaries.
2. **Open a Pull Request**: The Guardian automatically analyzes the changes.
3. **Review Feedback**: The tool posts a check run or comment detailing any new violations, complete with AI-generated explanations.

## Contributing

We welcome contributions! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for details on our code of conduct and the process for submitting pull requests.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
