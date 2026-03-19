# Next Steps for Gemini Vault Implementation

Based on the research from the `doibio` project, here is a proposed plan for implementing a robust, scalable, and maintainable data architecture for the Gemini project.

## 1. Adopt the Vault Architecture

The first step is to create the `vault`, which will serve as the central repository for all our data.

*   **Action**: Create a `vault` directory.
*   **Action**: Initialize the `vault` directory as a Git submodule. This will ensure that all data is version-controlled and can be managed independently of the main project codebase.

## 2. Define Core Entities and Adopt the Party Model

We will adopt the **Party Model** from the Salesforce Cloud Information Model (CIM) as the core of our identity representation.

*   **Action**: Create a `schemas` directory inside the `vault` (`vault/_schemas/`) to store JSON schemas for our entities.
*   **Action**: Define JSON schemas for the following core entities:
    *   `Party`: The universal entity for a person, organization, or household.
    *   `Individual`: For person-specific data.
    *   `Organization`: For company or institution-specific data.
    *   `Household`: For household groupings.
*   **Action**: Create the corresponding directories in the `vault`:
    *   `vault/parties/`
    *   `vault/individuals/`
    *   `vault/organizations/`
    *   `vault/households/`

## 3. Implement the Researcher Profile Concept

The `Researcher Profile` entity from the `doibio` project is a powerful concept for creating a unified view of a researcher by linking to various external data sources.

*   **Action**: Define a JSON schema for the `ResearcherProfile` entity in `vault/_schemas/`.
*   **Action**: Create a `researcher-profiles/` directory in the `vault` (`vault/researcher-profiles/`).
*   **Action**: The `ResearcherProfile` will serve as a hub, linking to external data sources. We will start with the following:
    *   ORCID Profile
    - Google Scholar Profile
    - GitHub Profile

## 4. Plan for Data Ingestion

We will create a plan for importing data from external sources. This will involve creating scripts to fetch data from APIs and create the corresponding Markdown files in the vault.

*   **Action**: Create an initial import script for ORCID profiles. This script will:
    1.  Fetch data from the ORCID Public API.
    2.  Create a Markdown file in `vault/orcid-profiles/`.
    3.  Link the ORCID profile to any existing `ResearcherProfile`.
*   **Action**: Create similar import scripts for Google Scholar and GitHub.

## 5. Set up Obsidian for Vault Interaction

Obsidian will be the primary UI for interacting with the vault. We need to document the recommended setup.

*   **Action**: Create a new document, `gemini-docs/GEMINI-OBSIDIAN-SETUP.md`, that outlines:
    *   How to open the `vault` directory in Obsidian.
    *   A list of recommended community plugins (e.g., Dataview).
    *   Instructions on how to use the graph view, backlinks, and Dataview queries to explore the vault.

## 6. Create Initial Records

To bootstrap the system, we will create a few initial records.

*   **Action**: Create a `Party`, `Individual`, and `ResearcherProfile` for a sample researcher.
*   **Action**: Manually create an ORCID profile file for the same researcher to demonstrate the linking mechanism.

By following this plan, we will establish a solid foundation for a powerful and flexible data architecture that is both human-readable and machine-actionable.
