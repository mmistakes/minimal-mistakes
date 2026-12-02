---
layout: single
title: "AZ-900 Study Notes: Azure Management and Governance"
date: 2026-12-02
show_date: true
toc: true
toc_label: "Management and Governance"
classes: wide
tags:
  - Azure
  - AZ-900
  - Cloud Computing
  - Certification
---

This is the third and last domain of **AZ-900: Microsoft Azure Fundamentals**: *Describe Azure management and governance*. It is worth **30–35% of the exam**, so roughly one question in three comes from this post. The good news: it is mostly a "which tool does what" domain. If you can match each tool to its one job, you get the points.

**In this post you'll learn:**
- What makes an Azure bill go up or down, and the tools for estimating and controlling cost
- What tags are for
- The governance tools: Microsoft Purview, Azure Policy, and resource locks
- The ways to manage and deploy resources: portal, Cloud Shell, CLI, PowerShell, Azure Arc, ARM, and infrastructure as code
- The monitoring tools: Azure Advisor, Azure Service Health, and Azure Monitor
- The look-alike pairs the exam loves to mix up, plus 20 practice questions

These notes follow the **skills measured as of July 20, 2026** in the [official study guide](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-900). Earlier domains are in my notes on [cloud concepts]({% post_url 2026-10-26-az-900-cloud-computing-cloud-models-azure-stack %}), [cloud service types]({% post_url 2026-10-27-az-900-cloud-service-types %}), and [IaaS vs. PaaS vs. SaaS use cases]({% post_url 2026-10-28-az-900-iaas-paas-saas-when-to-use %}).
{: .notice--info}

---

## 1. The Whole Domain on One Page

The domain has four parts. Each part answers one question.

| Part | The question it answers | Tools to know |
|---|---|---|
| **Cost management** | "How much will it cost, and how do I keep it under control?" | Pricing calculator, Cost Management, tags |
| **Governance and compliance** | "How do I make sure people follow the rules?" | Microsoft Purview, Azure Policy, resource locks |
| **Managing and deploying** | "How do I create and manage resources?" | Portal, Cloud Shell, CLI, PowerShell, Azure Arc, ARM, ARM templates, Bicep |
| **Monitoring** | "Is everything healthy, and what should I improve?" | Azure Advisor, Service Health, Azure Monitor |

If you only have five minutes before the exam, read this table and [section 6](#6-look-alike-pairs-the-exam-mixes-up).

---

## 2. Cost Management in Azure

Azure is **OpEx**: you pay for what you use, as you use it. That means your bill changes when your usage changes. The exam wants you to know *what* changes it and *which tool* helps.

### Factors that affect cost

| Factor | What it means |
|---|---|
| **Resource type** | A VM costs differently than a storage account. Settings matter too: VM size, OS, storage tier, redundancy level. |
| **Consumption** | Pay-as-you-go: use more, pay more. You can pay less by committing ahead of time (see below). |
| **Maintenance** | Leftover resources still cost money. Delete a VM but forget its disk and public IP, and you keep paying for them. |
| **Geography (region)** | The same resource has different prices in different regions, because power, labor, and taxes differ. |
| **Network traffic** | Data moving **into** Azure (inbound) is usually **free**. Data moving **out** (outbound) is usually **charged**, and the price depends on the billing zone. |
| **Subscription type** | Some subscriptions include free allowances, like the free trial with credit and 12 months of selected free services. |
| **Azure Marketplace** | Third-party products you buy there add the vendor's charges on top of Azure's. |

### Ways to pay less

| Option | How it saves money | Best for |
|---|---|---|
| **Reservations** | Commit to **1 or 3 years** of a resource and get a large discount (up to about 72% on VMs). | Steady workloads that always run |
| **Azure savings plan for compute** | Commit to a fixed hourly spend for 1 or 3 years; more flexible than a reservation. | Steady spend, changing VM types or regions |
| **Azure Hybrid Benefit** | Reuse Windows Server and SQL Server licenses you already own. | Companies with existing Microsoft licenses |
| **Spot VMs** | Use Azure's spare capacity at a deep discount. Azure can take the VM back at any time. | Jobs that can be interrupted (batch, testing) |
| **Right-sizing and shutdown** | Use a smaller VM, or stop/deallocate VMs when nobody needs them. | Everything |

### Pricing calculator

The **pricing calculator** estimates the cost of Azure resources **before you create them**.

- You pick products (VMs, storage, networking) and set options (region, size, hours per month).
- It gives you an **estimate**. It does **not** create anything and does **not** charge anything.
- You can save and share the estimate.

Older study material also covers the **Total Cost of Ownership (TCO) calculator**, which compared the cost of running a workload **on-premises** against running it **in Azure**. It is no longer on the skills list, but if you see it: *pricing calculator = "what will Azure cost?"*, *TCO calculator = "is Azure cheaper than my datacenter?"*
{: .notice--warning}

### Microsoft Cost Management

The pricing calculator is for **before** you deploy. **Cost Management** is for **after**: it shows what you are actually spending.

| Feature | What it does |
|---|---|
| **Cost analysis** | Charts and tables of your real spending. Break it down by resource, resource group, region, or **tag**. |
| **Budgets** | Set a spending limit for a subscription, resource group, or other scope. |
| **Cost alerts** | Get notified when spending gets close to or passes a limit. |
| **Recommendations** | Suggestions to cut waste, like unused or oversized resources (these come from Azure Advisor). |

The three kinds of cost alerts:

| Alert | Fires when... |
|---|---|
| **Budget alert** | Spending (or usage) reaches a budget threshold you set |
| **Credit alert** | Your prepaid Azure credit is almost used up (Enterprise Agreement customers) |
| **Department spending quota alert** | A department reaches a share of its quota (Enterprise Agreement customers) |

**A budget does not stop spending by itself.** By default it only sends an alert. To actually stop or shrink resources, you connect the budget to automation.
{: .notice--warning}

### Tags

A **tag** is a **name–value pair** you attach to a resource, resource group, or subscription. Example: `Environment = Production`, `CostCenter = Marketing`.

Tags are **metadata**: extra labels that help you organize resources beyond the resource-group structure.

| What tags help with | Example |
|---|---|
| **Cost management** | Group the bill by `CostCenter` to see what each department spends |
| **Resource management** | Find every resource that belongs to one app or workload |
| **Operations management** | Mark how critical a resource is, such as `Impact = Mission-critical` |
| **Security** | Classify data, such as `DataClass = Confidential` |
| **Governance and compliance** | Mark resources that must meet a standard, such as ISO 27001 |
| **Automation** | A script shuts down everything tagged `Shutdown = 6PM` |

Two facts the exam tests:

1. **Tags are not inherited by default.** A tag on a resource group does **not** automatically appear on the resources inside it.
2. **Azure Policy can enforce tags.** A policy can require a tag, or copy a tag from the resource group to its resources.

---

## 3. Governance and Compliance

**Governance** means setting rules and making sure your Azure environment follows them. There are three tools on the skills list, and each one controls a different thing.

### Microsoft Purview

**Microsoft Purview** is a family of **data governance, risk, and compliance** solutions. It gives you **one view of all your data**, wherever it lives: on-premises, in Azure, in other clouds, and in SaaS apps.

What it does:

- **Discovers** your data automatically and builds a map of it
- **Classifies sensitive data**, such as credit card or ID numbers
- **Tracks data lineage**: where data came from and where it moved
- Helps you **manage risk and compliance** for that data

**Keyword: data.** If the question is about knowing, classifying, or protecting your *data* across many places, the answer is Purview.

### Azure Policy

**Azure Policy** lets you create rules for your **resources** and checks that the resources follow them.

Examples of policies:

- Resources can only be created in **East US** and **West US**
- Only certain **VM sizes** are allowed
- Every resource **must have** a `CostCenter` tag
- Storage accounts **must** use encryption

Key facts:

| Fact | Detail |
|---|---|
| **What it can do** | **Deny** a non-compliant resource, **audit** it (flag it, but allow it), or **fix** it automatically in some cases (remediation) |
| **Existing resources** | Policy also evaluates resources that **already exist**, and reports which are non-compliant |
| **Initiative** | A **group of policies** assigned together toward one goal. Example: the "Enable Monitoring in Azure Security Center" initiative |
| **Scope** | Assign to a **management group, subscription, resource group, or resource** |
| **Inheritance** | A policy set at a higher level **flows down** to everything below it |
| **Built-in policies** | Azure ships with many ready-made policies and initiatives for storage, networking, compute, security, and monitoring |

### Resource locks

A **resource lock** prevents resources from being **deleted or changed by accident**.

| Lock type | Read | Modify | Delete |
|---|---|---|---|
| **Delete** (`CanNotDelete`) | ✅ | ✅ | ❌ |
| **ReadOnly** | ✅ | ❌ | ❌ |

Key facts:

- Apply a lock to a **subscription, resource group, or single resource**.
- Locks are **inherited**. A lock on a resource group protects every resource in it.
- Locks apply to **everyone, whatever their role**. Even an **Owner** cannot delete a locked resource.
- To delete or change a locked resource, you must **remove the lock first**, then do the action. That is two steps, on purpose.

### Service Trust Portal

The **Service Trust Portal** is a website where Microsoft publishes its **audit reports, compliance documents, and security practices**. Use it when you need proof that Microsoft's cloud services meet a standard such as ISO or SOC. It is not on the current skills list by name, but it still appears in the Microsoft Learn module, so know the one-line purpose.

### Policy vs. RBAC vs. locks

These three get confused all the time. They control different things:

| Tool | Controls | Example |
|---|---|---|
| **Azure RBAC** | **Who** can do **what** (user actions) | "Maria can create VMs in this resource group" |
| **Azure Policy** | What a **resource** is allowed to **look like** (resource properties) | "VMs here can only be size B2s, in East US" |
| **Resource lock** | Whether a resource can be **changed or deleted at all** | "Nobody can delete this production database" |

Maria has permission to create VMs (RBAC), but if she tries a size that policy forbids, Azure Policy blocks it. Both apply at the same time.

---

## 4. Managing and Deploying Resources

### The tools for talking to Azure

| Tool | What it is | Use it when |
|---|---|---|
| **Azure portal** | A **web-based graphical interface**. Click to build, manage, and monitor. Custom dashboards. | You want a visual view, or you're doing a one-off task |
| **Azure Cloud Shell** | A **shell that runs in your browser**. Offers both **Bash** (Azure CLI) and **PowerShell**. | You want a command line with **nothing to install**, from any device |
| **Azure CLI** | Command-line tool. Commands start with **`az`** and use **Bash-style** syntax. | You know Bash/Linux, or you're scripting |
| **Azure PowerShell** | Command-line tool. Uses **cmdlets** like **`New-AzVM`**. | You know PowerShell/Windows, or you're scripting |

Facts to remember:

- The **portal cannot automate** repeated work. For repeatable tasks, use the CLI, PowerShell, or templates.
- **Cloud Shell** needs **no local install**, is **already signed in** with your Azure account, and lets you **pick Bash or PowerShell**.
- **Both Azure CLI and Azure PowerShell run on Windows, Linux, and macOS.** They can do the same things. The only real difference is the **syntax**.

The same task in each:

```bash
# Azure CLI
az vm create --resource-group MyRG --name MyVM --image Ubuntu2204
```

```powershell
# Azure PowerShell
New-AzVM -ResourceGroupName "MyRG" -Name "MyVM" -Image "Ubuntu2204"
```

**How to tell them apart on the exam:** starts with `az` → Azure CLI. Looks like `Verb-AzNoun` → Azure PowerShell.

### Azure Arc

**Azure Arc extends Azure management to resources that are outside Azure**: servers in your own datacenter and resources in other clouds like AWS or Google Cloud.

Once a resource is connected to Arc, it shows up in Azure like a normal Azure resource. You can then use **the same Azure tools** on it: Azure Policy, tags, RBAC, Azure Monitor, and Defender for Cloud.

What Arc can manage outside Azure:

- **Servers** (Windows and Linux)
- **Kubernetes clusters**
- **Azure data services** (running anywhere)
- **SQL Server**
- **Virtual machines** on platforms like VMware vSphere and Azure Local

**Keywords: hybrid, multicloud, on-premises, "single place to manage."** Arc does not move your servers to Azure. It only manages them from Azure.

### Azure Resource Manager (ARM)

**Azure Resource Manager is the deployment and management service for Azure.** Every request to create, update, or delete a resource goes through ARM, no matter which tool sent it.

```text
Portal    Cloud Shell    Azure CLI    PowerShell    SDKs / REST
   \           |             |             |            /
    +-------------------------------------------------+
    |          Azure Resource Manager (ARM)           |
    +-------------------------------------------------+
                           |
          VMs, storage, networks, databases, ...
```

Because everything passes through ARM, you get:

- **Consistent results** from every tool
- **Access control (RBAC), tags, and locks** applied in one place
- **Resource groups**: deploy, manage, and delete related resources together
- **Templates**: describe your infrastructure in a file instead of clicking

### Infrastructure as code (IaC)

**Infrastructure as code** means you describe your infrastructure in **files** and deploy from those files, instead of creating resources by hand. You get deployments that are **repeatable, consistent, and version-controlled**.

Two styles exist:

| Style | You write... | Example |
|---|---|---|
| **Declarative** | **What** you want. The tool works out the steps. | ARM templates, Bicep |
| **Imperative** | **How** to do it, step by step. | A CLI or PowerShell script |

### ARM templates and Bicep

| | **ARM template** | **Bicep** |
|---|---|---|
| **Format** | **JSON** | A simpler, purpose-built language |
| **Style** | Declarative | Declarative |
| **Relationship** | The native format ARM understands | Is converted into an ARM template when deployed |
| **Why choose it** | Long-standing and universal | Shorter and easier to read and write |

Benefits of templates (both kinds):

- **Declarative syntax**: you state what you want, not the commands to get there
- **Repeatable results**: deploy the same file many times and get the same environment (dev, test, production)
- **Orchestration**: ARM works out the right order and deploys resources **in parallel** when it can
- **Modular**: split a big deployment into smaller reusable files
- **Extensible**: run PowerShell or Bash scripts as part of a deployment

**Example scenario:** A company needs 30 identical environments for 30 customers. → **ARM templates or Bicep**, not the portal.

---

## 5. Monitoring Tools

Three tools, three different jobs.

### Azure Advisor

**Azure Advisor looks at your resources and gives personalized recommendations** to improve them. It is free.

It makes recommendations in **five categories**:

| Category | Example recommendation |
|---|---|
| **Reliability** | Add redundancy so an app survives a failure |
| **Security** | Fix a security weakness (these come from Defender for Cloud) |
| **Performance** | Speed up a slow app or database |
| **Cost** | Shut down or resize a VM that is barely used |
| **Operational excellence** | Follow deployment and management best practices |

**Memory hook:** "**C**ats **S**leep **R**eally **P**eacefully **O**utside": **C**ost, **S**ecurity, **R**eliability, **P**erformance, **O**perational excellence.

**Keyword: recommendations.** Advisor advises. It does not make changes by itself.

### Azure Service Health

**Azure Service Health tells you about the health of Azure itself**, not your own app code. It combines three services, from widest to narrowest:

| Service | Scope | What it shows |
|---|---|---|
| **Azure Status** | **All of Azure**, every region, everyone | A public page with a global view of outages |
| **Service Health** | **The services and regions *you* use** | Service issues, **planned maintenance**, and health advisories that affect you. You can set alerts. |
| **Resource Health** | **Your individual resources** | Whether a specific resource, like one VM, is available right now, and its health history |

How to choose:

- "Is Azure having a worldwide problem?" → **Azure Status**
- "Will planned maintenance affect the regions I use?" → **Service Health**
- "Why is *this one VM* unavailable?" → **Resource Health**

### Azure Monitor

**Azure Monitor collects data from your resources, then helps you analyze it, visualize it, and act on it.** It works for resources in Azure, on-premises, and in other clouds.

It collects two kinds of data: **metrics** (numbers over time, like CPU %) and **logs** (records of events).

| Part of Azure Monitor | What it does | Keyword |
|---|---|---|
| **Log Analytics** | The place where you **write and run log queries** on the data Azure Monitor collected. Queries use the **Kusto Query Language (KQL)**. | "query logs" |
| **Azure Monitor alerts** | **Notify you** when a condition is met, such as CPU above 80%. Alerts use **action groups** to decide who gets notified and how (email, SMS, and so on), and can trigger an automatic fix. | "notify when a threshold is passed" |
| **Application Insights** | **Monitors your web applications**: request rates, response times, failure rates, dependencies, page views, and user counts. Works for apps in Azure, on-premises, or other clouds. | "application performance" |

Application Insights can also send **synthetic requests** to your app on a schedule, so you find out it is down even when no real users are on it.

---

## 6. Look-Alike Pairs the Exam Mixes Up

| These two... | The difference |
|---|---|
| **Pricing calculator** vs. **Cost Management** | Calculator = **estimate before** you deploy. Cost Management = **actual spending after** you deploy. |
| **Azure Policy** vs. **Azure RBAC** | Policy = what **resources** can look like. RBAC = what **users** can do. |
| **Azure Policy** vs. **resource lock** | Policy = rules about configuration. Lock = block delete or change entirely. |
| **Delete lock** vs. **ReadOnly lock** | Delete = can modify, can't delete. ReadOnly = can't modify, can't delete. |
| **Policy** vs. **initiative** | Policy = one rule. Initiative = a group of policies. |
| **Azure Advisor** vs. **Azure Monitor** | Advisor = **recommendations** to improve. Monitor = **collects metrics and logs**, alerts you. |
| **Service Health** vs. **Azure Monitor** | Service Health = health of **Azure's platform**. Monitor = health and performance of **your resources and apps**. |
| **Azure Status** vs. **Service Health** vs. **Resource Health** | Everyone's Azure → your services and regions → your one resource. |
| **Log Analytics** vs. **Application Insights** | Log Analytics = query logs. Application Insights = monitor a web app. |
| **Azure CLI** vs. **Azure PowerShell** | Same abilities, both cross-platform. `az ...` vs. `Verb-AzNoun`. |
| **Cloud Shell** vs. **Azure CLI** | Cloud Shell = the browser shell (the *place*). CLI = a command tool (which can run inside Cloud Shell). |
| **ARM** vs. **ARM template** | ARM = the management **service**. ARM template = a JSON **file** that ARM deploys. |
| **Azure Arc** vs. **Azure Stack** | Arc = **manage** outside resources from Azure. Stack = **run Azure services** in your own datacenter. |
| **Purview** vs. **Policy** | Purview = govern your **data**. Policy = govern your **resources**. |

---

## 7. Exam Clue Words

| Clue in the question | Answer |
|---|---|
| "estimate the cost before deploying" | **Pricing calculator** |
| "compare on-premises cost with Azure" | **TCO calculator** |
| "track actual spending", "set a budget", "alert when spending passes a limit" | **Cost Management** |
| "group costs by department", "name–value pair", "metadata" | **Tags** |
| "commit for one or three years to save" | **Reservations** |
| "reuse existing Windows Server or SQL Server licenses" | **Azure Hybrid Benefit** |
| "classify sensitive data", "data lineage", "map of data across clouds" | **Microsoft Purview** |
| "only allow certain regions or VM sizes", "enforce a standard", "audit compliance" | **Azure Policy** |
| "a group of policies" | **Initiative** |
| "prevent accidental deletion" | **Resource lock** (Delete) |
| "Microsoft's audit reports and compliance documents" | **Service Trust Portal** |
| "graphical", "web-based", "dashboard" | **Azure portal** |
| "browser-based shell", "no installation" | **Azure Cloud Shell** |
| "manage on-premises and multicloud servers from Azure" | **Azure Arc** |
| "repeatable deployments", "JSON file", "declarative" | **ARM templates** (or **Bicep**) |
| "the service every deployment goes through" | **Azure Resource Manager** |
| "recommendations", "best practices", "reduce cost of underused VMs" | **Azure Advisor** |
| "Azure outage", "planned maintenance", "health advisory" | **Azure Service Health** |
| "is this specific VM healthy" | **Resource Health** |
| "collect metrics and logs" | **Azure Monitor** |
| "query logs", "KQL" | **Log Analytics** |
| "notify when CPU passes 80%" | **Azure Monitor alerts** |
| "monitor web app performance, response time, failures" | **Application Insights** |

---

## 8. Practice Questions

**1. A company wants to know how much a planned set of VMs and storage will cost per month before creating anything. What should it use?**

<details markdown="1">
<summary>Show answer</summary>

**The pricing calculator.** It estimates cost before deployment and creates nothing.
</details>

**2. The finance team wants an email when the monthly Azure spend reaches 80% of $10,000. What should you set up?**

<details markdown="1">
<summary>Show answer</summary>

**A budget with a budget alert in Cost Management.**
</details>

**3. True or false: when spending passes a budget, Azure automatically stops your resources.**

<details markdown="1">
<summary>Show answer</summary>

**False.** A budget only sends alerts by default. Stopping resources needs automation that you set up.
</details>

**4. A company wants its bill split by department, but each department's resources are spread across many resource groups. What is the simplest solution?**

<details markdown="1">
<summary>Show answer</summary>

**Tags**, for example `Department = Sales`, then filter by tag in cost analysis.
</details>

**5. You add the tag `Environment = Production` to a resource group. Do the resources inside it get that tag automatically?**

<details markdown="1">
<summary>Show answer</summary>

**No.** Tags are not inherited by default. You can use **Azure Policy** to copy the tag to the resources.
</details>

**6. Which of these changes the cost of a VM: its region, its size, or how many hours it runs?**

<details markdown="1">
<summary>Show answer</summary>

**All three.** Geography, resource type/settings, and consumption all affect cost.
</details>

**7. A company will run the same database VMs 24/7 for the next three years. How can it lower the cost?**

<details markdown="1">
<summary>Show answer</summary>

**Reservations** (a three-year commitment). If it also owns SQL Server licenses, add **Azure Hybrid Benefit**.
</details>

**8. A company must make sure nobody creates resources outside the West Europe region. Which tool?**

<details markdown="1">
<summary>Show answer</summary>

**Azure Policy**, with an "allowed locations" policy.
</details>

**9. An administrator with the Owner role tries to delete a storage account and gets an error. No policy blocks it. What is the most likely cause?**

<details markdown="1">
<summary>Show answer</summary>

**A resource lock.** Locks apply to everyone, including Owners. Remove the lock first, then delete.
</details>

**10. Which lock type lets you change a resource's settings but not delete it?**

<details markdown="1">
<summary>Show answer</summary>

**Delete (`CanNotDelete`).** ReadOnly blocks changes as well.
</details>

**11. You assign a policy at the subscription level. Does it apply to a resource group created next month in that subscription?**

<details markdown="1">
<summary>Show answer</summary>

**Yes.** Policies are inherited by everything below the scope where they are assigned.
</details>

**12. A company has data in Azure, AWS, on-premises SQL Servers, and Microsoft 365. It wants one place to discover and classify sensitive data across all of them. Which service?**

<details markdown="1">
<summary>Show answer</summary>

**Microsoft Purview.**
</details>

**13. An admin on a borrowed tablet needs to run a few Azure CLI commands and can't install software. What should they use?**

<details markdown="1">
<summary>Show answer</summary>

**Azure Cloud Shell**, in the browser.
</details>

**14. True or false: Azure PowerShell only runs on Windows, and Azure CLI only runs on Linux.**

<details markdown="1">
<summary>Show answer</summary>

**False.** Both run on Windows, Linux, and macOS.
</details>

**15. A company has 200 servers in its own datacenter and 50 VMs in AWS. It wants to apply Azure Policy and Azure Monitor to all of them from one place. Which service?**

<details markdown="1">
<summary>Show answer</summary>

**Azure Arc.**
</details>

**16. A team must deploy the same environment to dev, test, and production with identical results every time. What should it use?**

<details markdown="1">
<summary>Show answer</summary>

**ARM templates or Bicep** (infrastructure as code).
</details>

**17. Which tool tells you that a VM has been running at 3% CPU for a month and suggests resizing it to save money?**

<details markdown="1">
<summary>Show answer</summary>

**Azure Advisor** (a Cost recommendation).
</details>

**18. Microsoft plans maintenance next week in a region you use. Where do you see this, and how do you get notified?**

<details markdown="1">
<summary>Show answer</summary>

**Azure Service Health** (the Service Health part), with a **Service Health alert**.
</details>

**19. Developers want to see response times, failure rates, and which pages of their web app are slow. Which tool?**

<details markdown="1">
<summary>Show answer</summary>

**Application Insights**, a feature of Azure Monitor.
</details>

**20. You want to write a query across collected logs to find every failed sign-in in the last 24 hours. Which tool?**

<details markdown="1">
<summary>Show answer</summary>

**Log Analytics** in Azure Monitor, using KQL.
</details>

---

## 9. Key Takeaways

1. **Cost:** pricing calculator **before**, Cost Management **after**, tags to **organize** the bill.
2. **Governance:** Purview governs **data**, Policy governs **resource settings**, locks stop **accidental deletes and changes**.
3. **Policy, RBAC, and locks** are three different controls: resource rules, user permissions, and protection for everyone.
4. **Everything goes through Azure Resource Manager**, whichever tool you use. ARM templates and Bicep make deployments **repeatable**.
5. **Azure Arc** brings on-premises and multicloud resources **under Azure management**.
6. **Monitoring:** Advisor **recommends**, Service Health reports on **Azure's own health**, Monitor **collects and alerts** on your resources.

## References

- [Study guide for Exam AZ-900 (Microsoft Learn)](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-900)
- [Describe cost management in Azure (Microsoft Learn)](https://learn.microsoft.com/en-us/training/modules/describe-cost-management-azure/)
- [Describe features and tools in Azure for governance and compliance (Microsoft Learn)](https://learn.microsoft.com/en-us/training/modules/describe-features-tools-azure-for-governance-compliance/)
- [Describe features and tools for managing and deploying Azure resources (Microsoft Learn)](https://learn.microsoft.com/en-us/training/modules/describe-features-tools-manage-deploy-azure-resources/)
- [Describe monitoring tools in Azure (Microsoft Learn)](https://learn.microsoft.com/en-us/training/modules/describe-monitoring-tools-azure/)
