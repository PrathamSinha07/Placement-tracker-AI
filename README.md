# Placement Tracker - Job Application Manager

[![Live Application](https://img.shields.io/badge/Production-Live-brightgreen?style=for-the-badge&logo=vercel)](https://placement-tracker-ai-xi.vercel.app)

[🚀 Live Application Url: https://placement-tracker-ai-xi.vercel.app](https://placement-tracker-ai-xi.vercel.app)

Placement Tracker is a high-performance, production-grade tracking workspace designed specifically for engineering students to systematically organize, manage, and monitor their career placement pipeline. By replacing screen-blocking pop-up dialogs and cluttered manual spreadsheets with a streamlined, interactive dark-theme dashboard, the platform eliminates tracking overhead and lets candidates focus entirely on interview success.

---

## 🏗️ Technical Stack Architecture

The application is engineered with a decoupled, serverless full-stack layout to optimize scalability, minimize response latency, and eliminate hosting maintenance costs.

```mermaid
graph TD
    A[Next.js 16 Client - Tailwind CSS] <-->|HTTPS REST API / JSON| B(AWS API Gateway)
    B <-->|CORS Proxy Integration| C[AWS Lambda Serverless Functions]
    C <-->|NoSQL Document CRUD| D[(Amazon DynamoDB Table)]
```

### 1. Core Frontend Layer (Next.js & Tailwind CSS)
Built on **Next.js 16 (React 19)** utilizing TypeScript for type-safety and structured data models. The client interface is a tailored, responsive dark-theme layout using custom Tailwind CSS grids:
* **Sidebar Layout**: Powered by a highly-structured dashboard layout (`grid-cols-[220px_1fr]`) ensuring a stable structural foundation across viewports.
* **Tailored User Authentication**: Secured natively via Firebase Auth to handle signup, login, and token-based credentials hydration.

#### Core Interactive Enhancements:
* **Unified Inline Row Deletion**: To prevent page flow disruption, screen-blocking modals are replaced with a responsive, double-click row-nested confirmation system. Double-clicking a delete button shifts the row into a temporary state displaying `Confirm` and `Cancel` buttons. If left idle, a `4-second auto-reset fallback timer` safely reverts the row to its default state.
* **Dynamic Pipeline Status Dropdowns**: Clickable status pills trigger a floating, z-index prioritized status dropdown (`z-[9999] bg-zinc-900`). The selection menu presents the 5 core job search milestones, each featuring a modern pulsing dot identifier:
  * 🔵 **Applied**: Modern Blue Theme
  * 🟢 **OA (Online Assessment)**: Cyan Theme
  * 🟡 **Interview**: Amber Theme
  * 🟢 **Offer Received**: Emerald Theme
  * 🔴 **Rejected**: Rose Theme
* **Streamlined Profiles Management**: A dedicated settings workspace stripped of placeholder navigation tabs, strictly isolating user displayName, professionalTitle, and targetRoles configurations for maximum focus.

### 2. Serverless Backend Layer (AWS Serverless stack)
An infrastructure model running 24/7 with zero cold-start maintenance, using the Serverless Framework for resource provisioning.
* **API Gateway & Routing**: Handles CORS preflight headers and HTTP verb routing dynamically, serving as the entry proxy.
* **AWS Lambda**: Executes single-purpose compute functions for database queries (`ScanCommand`), creation writes (`PutCommand`), and deletions (`DeleteCommand`).
* **Amazon DynamoDB**: A high-speed, horizontally scalable NoSQL database cluster that persists tracking data keyed securely by `applicationId`.

---

## 🛠️ Local Environment Setup

The workspace is split into decoupled layers (Next.js frontend and Lambda backend runner). To run the full stack locally:

### Prerequisites
* Node.js (v20+ recommended)
* Git

### Step 1: Install Dependencies
Install all package dependencies in the project root:
```bash
npm install
```

### Step 2: Configure Local Environment Variables
Create a `.env.local` file in the root directory to direct Next.js to the active API layer:
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### Step 3: Run the Backend Mock Server
To safely hook up database models and avoid browser connection refused errors (`ERR_CONNECTION_REFUSED`), start the backend local server in a separate terminal:
```bash
# Using the custom, zero-dependency inline local runner
node --input-type=module -e "import{createServer}from'http';import{handler}from'./lambda/index.js';createServer(async(req,res)=>{res.setHeader('Access-Control-Allow-Origin','*');res.setHeader('Access-Control-Allow-Methods','GET,POST,PUT,DELETE,OPTIONS');res.setHeader('Access-Control-Allow-Headers','Content-Type,Authorization,X-Amz-Date,X-Api-Key,X-Amz-Security-Token');if(req.method==='OPTIONS'){res.writeHead(200);res.end();return}let body='';req.on('data',c=>body+=c);req.on('end',async()=>{const url=new URL(req.url,'http://localhost');const q={};url.searchParams.forEach((v,k)=>q[k]=v);const ev={httpMethod:req.method,requestContext:{http:{method:req.method}},headers:req.headers,queryStringParameters:q,body:body||null};if(q.userId)ev.userId=q.userId;if(q.applicationId)ev.applicationId=q.applicationId;try{const resp=await handler(ev);if(resp.headers)Object.keys(resp.headers).forEach(k=>res.setHeader(k,resp.headers[k]));res.writeHead(resp.statusCode||200,{'Content-Type':'application/json'});res.end(resp.body||'')}catch(e){console.error(e);res.writeHead(500,{'Content-Type':'application/json'});res.end(JSON.stringify({error:e.message}))}})}).listen(3001,()=>console.log('Local backend active on port 3001'));"
```

### Step 4: Run the Frontend Server
Launch the Next.js development server in your main terminal:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) with your browser to interact with the frontend.

---

## 🚀 Live Cloud Deployment

### Backend AWS Stack Deployment
1. Install Serverless globally: `npm install -g serverless`
2. Authenticate CLI: `serverless login`
3. Deploy to production stage:
   ```bash
   serverless deploy --stage production
   ```
4. Copy the deployment Gateway Endpoint printed in the terminal logs and add it to your `.env.production` file.

### Frontend Vercel Deployment
1. Onboard your project repository on the [Vercel Dashboard](https://vercel.com).
2. Configure your build command as `npm run build` and output directory as `.next`.
3. In the Vercel project settings, register the `NEXT_PUBLIC_API_URL` environment variable pointing to your deployed AWS Gateway Endpoint.
4. Trigger the deployment build to take the platform live.
