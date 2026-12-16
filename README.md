# VoltReal ⚡

**Smarter home EV charging decisions through electricity prices, distribution tariffs, and solar production.**

VoltReal is a responsive web application designed to help electric vehicle owners explore economical charging times at home or on private premises.

The application combines electricity prices, distribution tariffs, solar production, and EV charging demand to compare different charging scenarios and provide decision-support recommendations.

Solar panels are not required, but users with solar installations can explore how their own electricity production may affect charging costs.

**VoltReal is intended for home and private-premises charging, not public charging stations or charging networks.**

**Live application:** [VoltReal on Cloudflare](https://crimson-term-01c7.israelelhuecapantic.workers.dev/)

**VoltReal repository:** [chargeflow-dashboard](https://github.com/IsraelGarcia666/chargeflow-dashboard)

**Original Python project:** [EV-Charging-Optimizer](https://github.com/IsraelGarcia666/EV-Charging-Optimizer)

**Developer portfolio:** [israelgarciareal.dev](https://www.israelgarciareal.dev/)

![VoltReal's cinematic EV-themed background](public/Background_2.png)

> **Current status:** VoltReal is publicly accessible and undergoing active live testing. The application is still evolving through practical testing, bug fixes, and improvements. It is not yet considered production-ready.

## What VoltReal does

- **Charging recommendations:** Displays BEST / GOOD / WAIT guidance based on electricity prices, distribution tariffs, solar production, and charging demand.
- **Automatic electricity prices:** Retrieves daytime and nighttime average electricity prices using data from the Pörssisähkö.net API through a separate Cloudflare Worker.
- **Manual price inputs:** Allows users to enter their own electricity prices and continue using the application when automatic data is unavailable.
- **Charging cost comparisons:** Estimates charging costs under different electricity price and distribution tariff conditions.
- **Solar production consideration:** Estimates the potential contribution of available solar energy to EV charging.
- **24-hour simulation:** Allows users to explore charging conditions across a daily period.
- **Optional EV battery estimates:** Calculates approximate charging energy, charging time, and additional driving range using vehicle-specific inputs.
- **Session history:** Provides browser-local storage for recording and reviewing charging sessions.
- **Responsive interface:** Supports desktop and mobile layouts with an EV-inspired cinematic visual design.

The optional vehicle battery estimates do not change the BEST / GOOD / WAIT recommendation. They concern the EV battery, not a separate household battery.

Automatic price mode uses average daytime and nighttime electricity prices rather than identifying the lowest individual price interval.

**Important:** VoltReal is a decision-support simulator, not a live charging controller. It does not directly connect to or control a vehicle, charger, or home energy system. Its calculations depend on user-provided information and assumptions and should not be treated as guaranteed savings.

---

## Project evolution

VoltReal started as a practical idea and gradually developed into a web application through my studies, independent experimentation, and AI-assisted development.

The project has allowed me to apply concepts learned during my Business Information Technology studies at Laurea University of Applied Sciences while becoming familiar with new tools and technologies.

### 1. The original concept — Excel

The original idea came from a practical question:

**When is it more economical to charge an electric vehicle at home?**

I initially explored this question using an Excel spreadsheet.

The model compared several factors:

- Electricity spot prices.
- Daytime and nighttime distribution tariffs.
- Electricity taxes and other cost components.
- EV charging power and energy demand.
- Available solar production.

One of the main considerations was whether charging during daytime, with partial solar coverage, could be more economical than charging at night, when distribution tariffs may be lower but solar production is unavailable.

The Excel model helped me organize the calculations and provided the foundation for the application's charging recommendations.

### 2. From Excel to Python and Streamlit

As I progressed through my programming studies at Laurea, I wanted to transform the spreadsheet into an interactive application.

Using the programming fundamentals I had learned, I developed **EV Charging Optimizer**, a Python application built with Streamlit.

The original project used Python, pandas, and Matplotlib for calculations, data processing, and visualization.

It allowed users to explore charging scenarios and compare the estimated cost of charging under different conditions, including electricity prices, distribution tariffs, and solar production.

This stage was particularly important because it helped me move from spreadsheet formulas to programming concepts such as variables, functions, conditional logic, and interactive user inputs.

It was also an opportunity to apply classroom knowledge to a practical problem related to my own interests in electric vehicles and household energy consumption.

The original application is preserved in its own repository:

**[EV-Charging-Optimizer — Python and Streamlit](https://github.com/IsraelGarcia666/EV-Charging-Optimizer)**

This is a separate repository from the current VoltReal web application and represents an earlier stage of the same project.

### 3. Transition to Lovable and AI-assisted development

The next stage was the transition from Python and Streamlit into a more modern web application.

I started experimenting with [Lovable](https://lovable.dev/), an AI-assisted application development platform, to explore a more sophisticated interface and user experience.

This introduced me to technologies including:

- React
- TypeScript
- Tailwind CSS
- Modern component-based web development

**React and TypeScript were new to me, and I have not yet formally studied either technology.**

Therefore, I consider this stage an introduction to these technologies through practical development rather than evidence of advanced proficiency.

AI-assisted development helped create the initial interface, generate code, troubleshoot technical problems, and explore alternative implementations.

My contributions included defining the application's requirements, providing the original charging concepts and calculation logic, evaluating suggested changes, testing functionality, and deciding which improvements to keep.

One important lesson from this process has been that AI-generated code still requires careful review, especially when working with calculations that influence financial decisions.

The new application eventually became **VoltReal**, with its source code maintained in the separate `chargeflow-dashboard` repository.

### 4. Local development with VS Code, Git, and GitHub

After the initial Lovable development, I continued working on VoltReal locally using Visual Studio Code.

This stage introduced a more structured development workflow involving:

- Node.js and npm for package management and local development.
- Vite for development and building the application.
- Git for version control.
- GitHub for repository management and development branches.
- Local testing and iterative improvements.
- AI-assisted troubleshooting and code reviews.

The work included integrating and reviewing the original charging calculations within the new web interface.

Other improvements included:

- Refining electricity price and distribution tariff comparisons.
- Developing optional EV battery and charging estimates.
- Improving the dashboard layout and mobile responsiveness.
- Introducing a cinematic visual design.
- Maintaining browser-local charging session history.
- Adding automatic electricity price integration.
- Organizing changes into separate development branches.

Git and GitHub became especially useful for keeping security improvements, visual design changes, experimental features, and deployment configurations organized.

This process has helped me become more familiar with version control and the importance of testing changes before integrating them into the main project.

### 5. Automatic electricity prices and API integration

A later improvement was the introduction of automatic electricity price retrieval.

The application originally relied on manually entered electricity prices.

I explored using the public [Pörssisähkö.net API](https://porssisahko.net/api) to obtain electricity price data relevant to Finland.

During implementation, direct requests from the frontend encountered browser cross-origin restrictions (CORS).

To address this, I deployed a separate Cloudflare Worker that retrieves the data and provides daytime and nighttime price averages to the VoltReal application.

The interface now supports two modes:

**Auto:** Retrieves available daytime and nighttime average prices.

**Manual:** Allows the user to enter electricity prices directly.

When the required automatic data is unavailable, the application retains its existing values, allowing the user to continue with manual inputs.

The price integration is an example of combining a frontend application with an external API and a small cloud-based service.

It has also helped me better understand API communication, asynchronous requests, browser security restrictions, and data availability.

### 6. Dependency reviews, security improvements, and deployment

As the project became more complex, I began reviewing its dependencies and security-related warnings.

This included updating dependencies, removing unnecessary packages associated with reported vulnerabilities, testing builds, and maintaining a dedicated security development branch.

A recent local production dependency audit using:

```bash
npm audit --omit=dev
```

reported **0 vulnerabilities**.

This result applies to the dependency audit performed at that point in development. It does not replace future audits, source-code security reviews, or ongoing maintenance.

#### GitHub Pages experiment

During development, I experimented with deploying VoltReal through GitHub Pages, including adjustments to application routing, build paths, and static files.

Although the configuration was tested locally and preserved in a separate development branch, I ultimately chose **Cloudflare as the hosting platform for VoltReal**.

My personal portfolio is hosted separately on GitHub Pages and will include links to the live VoltReal application and its GitHub repository.

VoltReal has its own GitHub repository, [chargeflow-dashboard](https://github.com/IsraelGarcia666/chargeflow-dashboard), separate from my personal portfolio repository. During development, I experimented with a GitHub Pages deployment using the `/ev-optimizer/` subpath. However, I ultimately chose Cloudflare to host VoltReal as a standalone application. My portfolio, hosted on GitHub Pages, will link to both the live application and its source code.

#### Cloudflare deployment

VoltReal was subsequently deployed to Cloudflare using its generated static assets.

The live application is available at:

[VoltReal — Live Application](https://crimson-term-01c7.israelelhuecapantic.workers.dev/)

The current application is served from a Cloudflare static-assets deployment.

A separate Cloudflare Worker handles electricity price retrieval and processing.

The Cloudflare application is currently updated through a manual deployment workflow. Pushing changes to GitHub does not automatically publish a new version of the website.

These deployment experiments have provided practical experience with build configurations, hosting platforms, frontend routing, and cloud-based services.

---

## Technology stack

The technologies used in VoltReal reflect its evolution through different development stages.

### Original project — EV Charging Optimizer

Repository: [EV-Charging-Optimizer](https://github.com/IsraelGarcia666/EV-Charging-Optimizer)

| Technology | Purpose                                     |
| ---------- | ------------------------------------------- |
| Excel      | Initial calculation model                   |
| Python     | Charging calculations and application logic |
| Streamlit  | Interactive application                     |
| pandas     | Data processing                             |
| Matplotlib | Data visualization                          |

### Current project — VoltReal

Repository: [chargeflow-dashboard](https://github.com/IsraelGarcia666/chargeflow-dashboard)

| Technology          | Purpose                                          |
| ------------------- | ------------------------------------------------ |
| React               | Component-based user interface                   |
| TypeScript          | Application source code                          |
| TanStack Start      | Application framework and routing                |
| Tailwind CSS        | Interface styling                                |
| Vite                | Development and build tooling                    |
| Node.js and npm     | Local development and dependency management      |
| Cloudflare Workers  | Deployment and electricity-price API integration |
| Pörssisähkö.net API | Electricity spot-price data                      |
| Git and GitHub      | Version control and repository management        |
| VS Code             | Local development environment                    |

The technologies listed describe the tools and frameworks used in the projects. They should not be interpreted as a claim of advanced proficiency in every technology, especially React and TypeScript, which I am still learning through practical experience.

## Run locally

Install [Node.js](https://nodejs.org/) and npm.

Clone the VoltReal repository:

```bash
git clone https://github.com/IsraelGarcia666/chargeflow-dashboard.git
cd chargeflow-dashboard
```

Install dependencies:

```bash
npm ci
```

Start the local development server:

```bash
npm run dev
```

Open the local address displayed in the terminal.

Create a build:

```bash
npm run build
```

### Deployment notes

The Cloudflare deployment uses the generated static assets in:

`.output/public`

The Cloudflare configuration serves the application from the root URL.

A separate experimental GitHub Pages configuration uses the `/ev-optimizer/` subpath. This was tested during development, but Cloudflare was ultimately selected to host VoltReal as a standalone application, with links to the live application and repository provided through my GitHub Pages.

Deployment configurations and feature improvements have been maintained in dedicated development branches.

## Testing, limitations, and current status

VoltReal is currently in an **active live-testing phase**.

Although the application is publicly accessible, it is not considered a finished or production-ready system.

Ongoing work includes testing calculations against real charging scenarios, identifying bugs, validating electricity-price information, improving usability, and reviewing application behavior under different conditions.

Current limitations include:

- Charging recommendations are estimates based on the inputs and model assumptions.
- Automatic electricity prices represent daytime and nighttime averages, not guaranteed optimal individual charging intervals.
- The application does not directly communicate with or control EV chargers or vehicles.
- Household electricity consumption and real-time home energy flows are not yet fully modeled.
- Solar production is represented through user-provided information rather than direct measurement from a solar installation.
- The optional EV battery estimate does not influence the main charging recommendation.

These limitations are important because VoltReal is intended to support user decisions, not replace electricity billing information, professional energy analysis, or automated charging management.

## Future development

There are several areas I would like to explore as the project continues evolving:

- Improving the accuracy and validation of charging cost estimates.
- Developing more realistic household electricity consumption modeling.
- Exploring the relationship between solar production, household demand, and EV charging.
- Improving automatic price handling and data availability.
- Expanding testing across different charging and tariff scenarios.
- Continuing usability, accessibility, and responsive design improvements.
- Improving documentation, maintenance, and deployment workflows.

VoltReal may also provide a foundation for future academic development.

A teacher has suggested that the charging optimization concept could potentially become a bachelor's thesis topic.

However, **no thesis topic has been selected or approved**, and VoltReal remains a personal learning and development project.

## Development approach and AI transparency

VoltReal combines my original concept and calculations with programming knowledge acquired through my studies, independent development, and AI-assisted tools.

I developed the original spreadsheet concept and Python/Streamlit application before transitioning to a modern web development workflow.

Lovable helped generate the initial modern interface, while subsequent work involved local development, testing, requirements refinement, version control, deployment, and AI-assisted troubleshooting.

I use AI tools to explore potential solutions, understand unfamiliar technologies, identify problems, and support development tasks.

However, I do not consider generated code automatically correct. I try to evaluate the suggestions, compare alternative approaches, and test the results before deciding which changes to retain.

The project therefore represents both a practical EV charging application and a record of my ongoing learning in software development.

## Credits

**Created and developed by Israel Garcia Real**

Business Information Technology student
Laurea University of Applied Sciences
Specialization: Developing Digital Services

**Portfolio:** [israelgarciareal.dev](https://www.israelgarciareal.dev/)

**Original application:** [EV Charging Optimizer — Python/Streamlit](https://github.com/IsraelGarcia666/EV-Charging-Optimizer)

**Current application:** [VoltReal — chargeflow-dashboard](https://github.com/IsraelGarcia666/chargeflow-dashboard)

Initial web interface created with assistance from Lovable. Subsequent development has combined my own requirements, testing, technical learning, and development work with AI-assisted implementation and troubleshooting.
