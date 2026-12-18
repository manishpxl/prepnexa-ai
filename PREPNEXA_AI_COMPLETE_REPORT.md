# PREPNEXA AI — COMPLETE PROJECT REPORT & PPT GUIDE
### Full Documentation for Presentation, Viva, and Interview Preparation

---

# TABLE OF CONTENTS

1. Project Overview
2. Problem Statement
3. Objectives
4. Tech Stack
5. System Architecture
6. Database Design
7. Module-wise Explanation
8. API Endpoints
9. Key Features
10. Workflow / User Journey
11. AI Integration Details
12. Payment Integration
13. Security Implementation
14. Challenges & Solutions
15. Future Scope
16. PPT Slide-by-Slide Guide
17. All Possible Interview Questions & Answers

---

# SECTION 1 — PROJECT OVERVIEW

**Project Name:** Prepnexa AI
**Type:** Full-Stack Web Application
**Domain:** EdTech / AI-Powered Interview Preparation
**Purpose:** An AI-powered mock interview platform that simulates real interviews
with voice-based interaction, AI evaluation, and detailed performance reports.

**One-Line Pitch:**
"Prepnexa AI is a smart interview preparation platform that conducts live AI-powered
mock interviews, evaluates your answers in real-time, and gives you a detailed
performance report — so you can practice smarter and get hired faster."

---

# SECTION 2 — PROBLEM STATEMENT

Most job seekers struggle with interview preparation because:
- No real-time feedback on their answers
- No availability of a human interviewer at any time
- Generic question banks that don't match their resume or role
- No way to track improvement over multiple sessions
- Expensive coaching or mock interview services

Prepnexa AI solves all of these by providing an always-available, personalized,
AI-driven interview experience at a fraction of the cost.

---

# SECTION 3 — OBJECTIVES

1. Build a platform where users can practice technical and HR interviews anytime
2. Use AI to generate personalized questions based on role, experience, and resume
3. Evaluate answers in real-time using AI scoring (confidence, communication, correctness)
4. Provide voice-based interaction using browser-native Web Speech API
5. Generate detailed performance reports with charts and PDF export
6. Implement a credit-based monetization system with Razorpay payments
7. Ensure secure authentication using Google OAuth + JWT cookies

---

---

# SECTION 4 — TECH STACK

## Frontend
| Technology        | Version   | Purpose                                      |
|-------------------|-----------|----------------------------------------------|
| React             | 19.2.0    | UI library for building components           |
| Vite              | 7.3.1     | Build tool and dev server                    |
| Tailwind CSS      | 4.1.18    | Utility-first CSS styling                    |
| Redux Toolkit     | 2.11.2    | Global state management                      |
| React Router DOM  | 7.13.0    | Client-side routing                          |
| Axios             | 1.13.5    | HTTP requests to backend                     |
| Framer Motion     | 12.34.1   | Animations and transitions                   |
| Recharts          | 3.7.0     | Performance trend charts                     |
| jsPDF             | 4.2.0     | PDF report generation                        |
| jspdf-autotable   | 5.0.7     | Table formatting in PDF                      |
| Firebase          | 12.9.0    | Google OAuth authentication                  |
| react-circular-progressbar | 2.2.0 | Circular score display               |
| react-icons       | 5.5.0     | Icon library                                 |
| Web Speech API    | Browser   | Text-to-speech and speech recognition        |

## Backend
| Technology        | Version   | Purpose                                      |
|-------------------|-----------|----------------------------------------------|
| Node.js           | LTS       | JavaScript runtime                           |
| Express           | 5.2.1     | Web framework for REST API                   |
| Mongoose          | 9.2.1     | MongoDB ODM                                  |
| MongoDB           | Cloud     | NoSQL database                               |
| JWT               | 9.0.3     | Token-based authentication                   |
| cookie-parser     | 1.4.7     | Parse httpOnly cookies                       |
| cors              | 2.8.6     | Cross-origin resource sharing                |
| dotenv            | 17.3.1    | Environment variable management              |
| multer            | 2.0.2     | File upload handling (resume)                |
| pdfjs-dist        | 5.4.624   | PDF text extraction                          |
| razorpay          | 2.9.6     | Payment gateway integration                  |
| crypto            | 1.0.1     | HMAC signature verification                  |
| nodemon           | 3.1.11    | Auto-restart during development              |

## External Services
| Service           | Purpose                                      |
|-------------------|----------------------------------------------|
| OpenRouter API    | Gateway to GPT-4o-mini AI model              |
| Firebase Auth     | Google Sign-In OAuth provider                |
| Razorpay          | Indian payment gateway                       |
| MongoDB Atlas     | Cloud database hosting                       |

---

# SECTION 5 — SYSTEM ARCHITECTURE

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT (React)                        │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │  Home    │  │Interview │  │ History  │  │ Pricing  │   │
│  │  Page    │  │  Page    │  │  Page    │  │  Page    │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
│         │            │              │              │         │
│         └────────────┴──────────────┴──────────────┘        │
│                           │                                  │
│                    Redux Store (State)                       │
│                           │                                  │
│                    Axios HTTP Client                         │
└───────────────────────────┼─────────────────────────────────┘
                            │ REST API (JSON + Cookies)
┌───────────────────────────┼─────────────────────────────────┐
│                    SERVER (Express)                          │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │  /auth   │  │  /user   │  │/interview│  │/payment  │   │
│  │  Router  │  │  Router  │  │  Router  │  │  Router  │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
│         │            │              │              │         │
│         └────────────┴──────────────┴──────────────┘        │
│                           │                                  │
│              isAuth Middleware (JWT Verification)            │
│                           │                                  │
│         ┌─────────────────┼─────────────────┐               │
│         │                 │                 │               │
│    MongoDB           OpenRouter         Razorpay            │
│    (Mongoose)        (GPT-4o-mini)      (Payments)          │
└─────────────────────────────────────────────────────────────┘
```

**Architecture Pattern:** MVC (Model-View-Controller)
**Communication:** RESTful API with JSON
**Auth Strategy:** Stateless JWT stored in httpOnly cookies
**AI Strategy:** Prompt engineering with structured JSON responses

---

---

# SECTION 6 — DATABASE DESIGN

## Collection 1: Users
```js
{
  _id: ObjectId,
  name: String (required),
  email: String (unique, required),
  credits: Number (default: 250),
  createdAt: Date,
  updatedAt: Date
}
```
- Every new user gets 250 free credits (5 free interviews)
- Credits are decremented by 50 per interview session

## Collection 2: Interviews
```js
{
  _id: ObjectId,
  userId: ObjectId (ref: User),
  role: String,
  experience: String,
  mode: "HR" | "Technical",
  resumeText: String,
  questions: [
    {
      question: String,
      difficulty: "easy" | "medium" | "hard",
      timeLimit: 60 | 90 | 120,
      answer: String,
      feedback: String,
      score: Number (0-10),
      confidence: Number (0-10),
      communication: Number (0-10),
      correctness: Number (0-10)
    }
  ],
  finalScore: Number,
  status: "Incompleted" | "completed",
  createdAt: Date,
  updatedAt: Date
}
```
- 12 questions per interview
- Questions 1-4: easy (60s), 5-8: medium (90s), 9-12: hard (120s)
- finalScore = average of all question scores

## Collection 3: Payments
```js
{
  _id: ObjectId,
  userId: ObjectId (ref: User),
  planId: String,
  amount: Number,
  credits: Number,
  razorpayOrderId: String,
  razorpayPaymentId: String,
  status: "created" | "paid" | "failed",
  createdAt: Date,
  updatedAt: Date
}
```

---

# SECTION 7 — MODULE-WISE EXPLANATION

## Module 1: Authentication Module
**Files:** auth.controller.js, auth.route.js, isAuth.js, token.js, firebase.js

**Flow:**
1. User clicks "Sign in with Google" on frontend
2. Firebase SDK opens Google OAuth popup
3. On success, Firebase returns user's name and email
4. Frontend sends name + email to POST /api/auth/google
5. Backend finds or creates user in MongoDB
6. Backend generates JWT (7-day expiry) and sets httpOnly cookie
7. User object returned to frontend, stored in Redux

**Key Code — JWT Generation:**
```js
const genToken = async (userId) => {
  const token = jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
  return token;
};
```

**Key Code — Auth Middleware:**
```js
const isAuth = async (req, res, next) => {
  const { token } = req.cookies;
  const verifyToken = jwt.verify(token, process.env.JWT_SECRET);
  req.userId = verifyToken.userId;
  next();
};
```

---

## Module 2: Resume Analysis Module
**Files:** interview.controller.js (analyzeResume), multer.js

**Flow:**
1. User uploads PDF resume in Step1SetUp
2. Multer middleware saves file to /server/public/
3. pdfjs-dist reads the file and extracts raw text page by page
4. Raw text sent to GPT-4o-mini with structured prompt
5. AI returns JSON: { role, experience, experienceLevel, projects, skills, education, summary }
6. Frontend auto-fills the form fields
7. Uploaded file is deleted from server after processing

**Key Code — PDF Text Extraction:**
```js
const pdf = await pdfjsLib.getDocument({ data: uint8Array }).promise;
for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
  const page = await pdf.getPage(pageNum);
  const content = await page.getTextContent();
  resumeText += content.items.map((item) => item.str || "").join(" ");
}
```

---

## Module 3: Question Generation Module
**Files:** interview.controller.js (generateQuestion)

**Flow:**
1. Frontend sends: role, experience, mode, resumeText, projects, skills
2. Backend detects experience level (fresher/junior/mid/senior)
3. Checks user has >= 50 credits
4. Builds detailed prompt with candidate context
5. AI generates exactly 12 questions in JSON format
6. Questions normalized: difficulty and timeLimit assigned by index
7. Interview document created in MongoDB
8. 50 credits deducted from user

**Experience Level Detection:**
```js
function detectExperienceLevel(experience, resumeText) {
  const exp = `${experience} ${resumeText}`.toLowerCase();
  if (exp.includes("fresher") || exp.includes("intern")) return "fresher";
  if (exp.includes("1 year") || exp.includes("2 year")) return "junior";
  if (exp.includes("3 year") || exp.includes("4 year") || exp.includes("5 year")) return "mid";
  return "senior";
}
```

---

## Module 4: Live Interview Module
**Files:** Step2Interview.jsx, Timer.jsx

**Key Technologies:** Web Speech API (SpeechSynthesis + SpeechRecognition)

**Flow:**
1. User clicks "Begin Interview"
2. AI avatar video starts, AI speaks welcome message
3. AI speaks Question 1, mic turns on automatically
4. User speaks answer (transcribed in real-time) or types
5. Timer counts down based on difficulty
6. On submit (or timeout): answer sent to backend for AI evaluation
7. AI speaks feedback, moves to next question
8. After Q12: finish API called, report generated

**Voice Orchestration:**
```js
// AI speaks → video plays → mic OFF
utterance.onstart = () => {
  setIsAIPlaying(true);
  videoRef.current?.play();
  stopMic();
};

// AI finishes → video pauses → mic ON
utterance.onend = () => {
  setIsAIPlaying(false);
  videoRef.current?.pause();
  startMic(); // user can now speak
};
```

---

## Module 5: Answer Evaluation Module
**Files:** interview.controller.js (submitAnswer)

**Flow:**
1. Answer + timeTaken sent to POST /api/interview/submit-answer
2. If no answer → score 0, feedback "You did not submit an answer"
3. If timeTaken > timeLimit → score 0, feedback "Time limit exceeded"
4. Otherwise → AI evaluates on 3 dimensions (0-10 each):
   - Confidence: How assertive and clear the answer sounds
   - Communication: Clarity, structure, and delivery
   - Correctness: Technical or factual accuracy
5. finalScore = average of three scores
6. Feedback stored in MongoDB question subdocument

---

## Module 6: Report Module
**Files:** Step3Report.jsx, InterviewReport.jsx

**Features:**
- Circular progress bar showing final score (green ≥8, amber ≥5, red <5)
- Skill bars for Confidence, Communication, Correctness
- Area chart showing score trend across all 12 questions
- Question-by-question review with navigation
- AI Insight paragraph with personalized advice
- PDF download with full formatted report

---

## Module 7: Payment Module
**Files:** payment.controller.js, payment.route.js, razorpay.service.js

**Plans:**
- Starter Pack: ₹50 → 200 credits
- Pro Pack: ₹100 → 500 credits

**Razorpay Flow:**
1. POST /api/payment/order → creates Razorpay order
2. Frontend opens Razorpay checkout widget
3. User pays → Razorpay returns order_id, payment_id, signature
4. POST /api/payment/verify → backend verifies HMAC-SHA256 signature
5. If valid → credits added to user account

**Signature Verification (Security):**
```js
const body = `${razorpay_order_id}|${razorpay_payment_id}`;
const expectedSignature = crypto
  .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
  .update(body)
  .digest("hex");

if (expectedSignature !== razorpay_signature) {
  return res.status(400).json({ message: "Invalid payment signature" });
}
```

---

---

# SECTION 8 — API ENDPOINTS

## Auth Routes — /api/auth
| Method | Endpoint       | Auth | Description                        |
|--------|----------------|------|------------------------------------|
| POST   | /google        | No   | Google OAuth login / register      |
| POST   | /logout        | No   | Clear JWT cookie and logout        |

## User Routes — /api/user
| Method | Endpoint       | Auth | Description                        |
|--------|----------------|------|------------------------------------|
| GET    | /current-user  | Yes  | Get logged-in user's data          |

## Interview Routes — /api/interview
| Method | Endpoint              | Auth | Description                        |
|--------|-----------------------|------|------------------------------------|
| POST   | /resume               | Yes  | Upload and analyze resume PDF      |
| POST   | /generate-questions   | Yes  | Generate 12 AI interview questions |
| POST   | /submit-answer        | Yes  | Submit answer for AI evaluation    |
| POST   | /finish               | Yes  | Finish interview, compute scores   |
| GET    | /get-interview        | Yes  | Get all interviews for current user|
| GET    | /report/:id           | Yes  | Get full report for one interview  |

## Payment Routes — /api/payment
| Method | Endpoint       | Auth | Description                        |
|--------|----------------|------|------------------------------------|
| POST   | /order         | Yes  | Create Razorpay payment order      |
| POST   | /verify        | Yes  | Verify payment and add credits     |

---

# SECTION 9 — KEY FEATURES

1. **Google OAuth Authentication** — One-click login, no passwords
2. **Resume Intelligence** — Upload PDF, AI extracts role/skills/projects automatically
3. **AI Question Generation** — 12 personalized questions based on role + resume + experience
4. **Adaptive Difficulty** — Questions escalate from easy → medium → hard
5. **Voice Interview** — AI speaks questions, user answers by voice (Speech API)
6. **AI Avatar** — Male/female video avatar synced with AI speech
7. **Real-time Timer** — Per-question countdown (60/90/120 seconds)
8. **AI Answer Evaluation** — Scores confidence, communication, correctness
9. **Instant Feedback** — AI speaks feedback after each answer
10. **Performance Report** — Charts, scores, skill breakdown, question review
11. **PDF Export** — Download full formatted interview report
12. **Interview History** — All past sessions with scores and status
13. **Credit System** — 250 free credits, buy more via Razorpay
14. **Dark Mode** — Full dark/light theme support
15. **Responsive Design** — Works on desktop and mobile

---

# SECTION 10 — WORKFLOW / USER JOURNEY

```
STEP 1: Landing
User visits prepnexa.ai → sees Home page with hero, features, how-it-works

STEP 2: Authentication
Clicks "Start Interview" → not logged in → AuthModal appears
Clicks "Sign in with Google" → Firebase OAuth → JWT cookie set
Redux state updated with user data

STEP 3: Interview Setup (Step 1)
Navigates to /interview → Step1SetUp component
Option A: Manually enter role + experience + mode
Option B: Upload resume → AI auto-fills all fields
Clicks "Start Interview" → 50 credits deducted → 12 questions generated

STEP 4: Live Interview (Step 2)
AI avatar appears → speaks welcome message
For each of 12 questions:
  → AI speaks question (video plays)
  → Timer starts (60/90/120s)
  → User speaks or types answer
  → Submit → AI evaluates → AI speaks feedback
  → Auto-advance to next question
After Q12 → finish API called

STEP 5: Report (Step 3)
Final score displayed (circular progress bar)
Skill breakdown: Confidence / Communication / Correctness
Performance trend chart (Q1 to Q12)
Question-by-question review with AI feedback
AI Insight paragraph
Download PDF button

STEP 6: History
Visit /history → see all past interviews
Click any → view full report at /report/:id

STEP 7: Buy Credits (when needed)
Visit /pricing → choose Starter (₹50) or Pro (₹100)
Razorpay checkout → pay → credits added instantly
```

---

# SECTION 11 — AI INTEGRATION DETAILS

## AI Model Used
- **Model:** openai/gpt-4o-mini
- **Gateway:** OpenRouter API (https://openrouter.ai)
- **Why OpenRouter?** Single API key to access multiple AI models with unified billing

## Three AI Use Cases

### Use Case 1: Resume Analysis
- **Input:** Raw text extracted from PDF resume
- **Prompt:** "You are an expert resume analyzer. Extract role, experience, skills, projects, education. Return ONLY valid JSON."
- **Output:** Structured JSON with candidate profile

### Use Case 2: Question Generation
- **Input:** Candidate name, role, experience level, mode, projects, skills, resume text
- **Prompt:** Detailed system prompt with mode-specific flow (Technical/HR/Mixed), difficulty distribution, time limits, and natural interview progression rules
- **Output:** JSON array of 12 questions with difficulty and timeLimit

### Use Case 3: Answer Evaluation
- **Input:** Question text + candidate's answer
- **Prompt:** "Score confidence (0-10), communication (0-10), correctness (0-10). Return JSON with scores and 10-15 word feedback."
- **Output:** JSON with 4 scores and feedback string

## Safe JSON Parsing
```js
function safeJsonParse(text) {
  try {
    return JSON.parse(text);
  } catch {
    const objectMatch = text.match(/\{[\s\S]*\}/);
    if (objectMatch) return JSON.parse(objectMatch[0]);
    throw new Error("Invalid JSON returned by AI");
  }
}
```
This handles cases where the AI wraps JSON in markdown code blocks.

---

# SECTION 12 — SECURITY IMPLEMENTATION

1. **httpOnly JWT Cookies** — Token cannot be accessed by JavaScript (XSS protection)
2. **sameSite: strict** — Cookie not sent on cross-site requests (CSRF protection)
3. **HMAC-SHA256 Signature Verification** — Razorpay payment cannot be faked
4. **isAuth Middleware** — All protected routes verify JWT before processing
5. **Credit Check** — Server validates credits before generating questions
6. **File Cleanup** — Uploaded resume PDFs deleted immediately after processing
7. **CORS Configuration** — Only the client URL is whitelisted
8. **Environment Variables** — All secrets in .env files, never hardcoded

---

# SECTION 13 — CHALLENGES & SOLUTIONS

| Challenge | Solution |
|-----------|----------|
| AI returns JSON wrapped in markdown | safeJsonParse() with regex fallback |
| Speech recognition stops mid-session | recognition.onend auto-restarts it |
| AI speaks while mic is on (echo) | Mic disabled during AI speech, re-enabled on utterance.onend |
| PDF text extraction quality | pdfjs-dist with whitespace normalization |
| Razorpay payment fraud | HMAC-SHA256 signature verification on backend |
| Credits deducted before questions arrive | Credits deducted only after successful question generation |
| Dark mode flash on page load | Theme applied in main.jsx before React renders |
| Interview state lost on refresh | Interview data passed via React state (in-memory) |

---

# SECTION 14 — FUTURE SCOPE

1. **Video Recording** — Record user's face during interview for body language analysis
2. **Leaderboard** — Compare scores with other users in same role
3. **Company-specific Prep** — Questions tailored to specific companies (Google, Amazon, etc.)
4. **Coding Round** — Integrated code editor for DSA questions
5. **Subscription Model** — Monthly unlimited plans instead of per-interview credits
6. **Mobile App** — React Native version for iOS and Android
7. **Multi-language Support** — Interviews in Hindi, Spanish, etc.
8. **Interview Scheduling** — Book sessions with human mentors
9. **Analytics Dashboard** — Track improvement trends over weeks/months
10. **Resume Builder** — Generate ATS-optimized resumes from profile data

---

---

# SECTION 15 — PPT SLIDE-BY-SLIDE GUIDE

## Slide 1 — Title Slide
- **Title:** Prepnexa AI
- **Subtitle:** AI-Powered Mock Interview Platform
- **Your Name, Roll No, College, Date**
- **Visual:** Logo / dark background with emerald green accent

## Slide 2 — Problem Statement
- Bullet points:
  - No real-time feedback during practice
  - Human interviewers not available 24/7
  - Generic questions don't match your resume
  - No way to track improvement over time
  - Expensive coaching services
- **Visual:** Frustrated student icon

## Slide 3 — Our Solution
- "Prepnexa AI — Practice smarter, get hired faster"
- Key points:
  - AI interviewer available 24/7
  - Personalized questions from your resume
  - Voice-based real interview simulation
  - Instant AI feedback and scoring
  - Detailed performance reports
- **Visual:** App screenshot or mockup

## Slide 4 — Tech Stack
- Two columns: Frontend | Backend
- Use technology logos (React, Node, MongoDB, etc.)
- Mention: OpenRouter (GPT-4o-mini), Firebase, Razorpay

## Slide 5 — System Architecture Diagram
- Show the client-server-database-AI flow diagram
- Highlight: React → Express → MongoDB + OpenRouter + Razorpay

## Slide 6 — Database Design
- Show 3 collections: Users, Interviews, Payments
- Show key fields for each
- Mention: 12 questions per interview, subdocument pattern

## Slide 7 — Key Features (Part 1)
- Resume Intelligence (PDF → AI → Auto-fill)
- AI Question Generation (12 personalized questions)
- Adaptive Difficulty (Easy → Medium → Hard)
- Credit System (250 free, buy more)

## Slide 8 — Key Features (Part 2)
- Voice Interview (Text-to-Speech + Speech Recognition)
- AI Avatar (synced video)
- Real-time Timer
- Instant AI Feedback after each answer

## Slide 9 — User Journey / Workflow
- Flowchart: Login → Setup → Interview → Report → History
- Keep it visual with arrows

## Slide 10 — AI Integration
- 3 AI use cases with icons:
  1. Resume Analysis
  2. Question Generation
  3. Answer Evaluation
- Model: GPT-4o-mini via OpenRouter
- Show sample prompt → sample output

## Slide 11 — Live Interview Demo Slide
- Screenshot of Step2Interview
- Highlight: AI avatar, timer, mic button, answer textarea, progress bar
- Mention: Web Speech API (browser-native, no extra cost)

## Slide 12 — Report & Analytics
- Screenshot of Step3Report
- Highlight: Circular score, skill bars, area chart, question review, PDF download

## Slide 13 — Payment Integration
- Razorpay flow diagram
- Plans: Free (250 credits), Starter ₹50 (200 credits), Pro ₹100 (500 credits)
- Mention: HMAC-SHA256 signature verification for security

## Slide 14 — Security
- httpOnly JWT cookies
- CORS whitelisting
- Payment signature verification
- File cleanup after resume processing
- Server-side credit validation

## Slide 15 — Challenges & Solutions
- Table format: Challenge | Solution
- Pick 4-5 most interesting ones

## Slide 16 — Future Scope
- 4-5 bullet points with icons
- Video recording, coding round, mobile app, company-specific prep

## Slide 17 — Conclusion
- "Prepnexa AI bridges the gap between preparation and performance"
- Summary of what was built
- Technologies mastered
- Thank you

---

---

# SECTION 16 — ALL POSSIBLE INTERVIEW QUESTIONS & ANSWERS

## ═══════════════════════════════════════
## CATEGORY A: PROJECT OVERVIEW QUESTIONS
## ═══════════════════════════════════════

**Q1. What is Prepnexa AI? Explain your project in 2 minutes.**

A: Prepnexa AI is a full-stack AI-powered mock interview platform. The idea is simple —
most people struggle with interview preparation because they have no one to practice with
and no way to get real feedback. Prepnexa AI solves this by acting as an AI interviewer.

The user logs in with Google, uploads their resume, and the AI analyzes it to understand
their role, skills, and projects. Then it generates 12 personalized interview questions
that get progressively harder. During the interview, an AI avatar speaks the questions
aloud using Text-to-Speech, the user answers by voice or typing, and the AI evaluates
each answer in real-time on confidence, communication, and correctness. At the end, a
detailed report is generated with charts, scores, and a downloadable PDF.

The platform runs on React + Node.js + MongoDB, uses GPT-4o-mini via OpenRouter for AI,
Firebase for Google login, and Razorpay for payments.

---

**Q2. Why did you choose this project?**

A: Interview preparation is a real problem I personally faced. Most resources give you
question banks but no feedback. I wanted to build something that actually simulates the
pressure of a real interview — with a timer, a speaking interviewer, and instant feedback.
The project also gave me the opportunity to integrate multiple advanced technologies:
AI APIs, voice APIs, payment gateways, PDF processing, and real-time state management —
all in one application.

---

**Q3. What problem does Prepnexa AI solve?**

A: It solves three core problems:
1. Availability — A human interviewer is not available 24/7. AI is.
2. Personalization — Generic question banks don't know your resume. Prepnexa reads it.
3. Feedback — Most practice sessions give no feedback. Prepnexa scores every answer.

---

## ═══════════════════════════════════════
## CATEGORY B: FRONTEND QUESTIONS
## ═══════════════════════════════════════

**Q4. Why did you use React for the frontend?**

A: React is the industry standard for building dynamic, component-based UIs. It allows
me to break the UI into reusable components (Navbar, Step1SetUp, Step2Interview, etc.),
manage state efficiently, and handle complex UI interactions like the live interview flow.
React 19 also brings performance improvements with concurrent rendering.

---

**Q5. What is Redux and why did you use it?**

A: Redux is a global state management library. I used Redux Toolkit (the modern version)
to store the logged-in user's data — name, email, credits — in a central store. This way,
any component across the app can access the user's data without prop drilling.

```js
// userSlice.js
const userSlice = createSlice({
  name: "user",
  initialState: { userData: null },
  reducers: {
    setUserData: (state, action) => { state.userData = action.payload; }
  }
});
```

When the user logs in, I dispatch setUserData(user). When they log out, I dispatch
setUserData(null). Every component that needs user data reads from the Redux store.

---

**Q6. How does routing work in your application?**

A: I used React Router DOM v7 for client-side routing. The routes are defined in App.jsx:
- / → Home page
- /auth → Auth page
- /interview → Interview wizard (3 steps)
- /history → Interview history
- /pricing → Pricing page
- /report/:id → Individual interview report (dynamic route)

The :id in /report/:id is a URL parameter that I extract using useParams() to fetch
the specific interview report from the backend.

---

**Q7. Explain the 3-step interview wizard pattern.**

A: The InterviewPage component manages a step state (1, 2, or 3). Based on the step,
it renders one of three components:
- Step 1 (step === 1): Step1SetUp — configuration form
- Step 2 (step === 2): Step2Interview — live interview
- Step 3 (step === 3): Step3Report — results

Data flows forward: Step1 calls onStart(data) which sets interviewData and advances
to step 2. Step2 calls onFinish(report) which sets the report data and advances to step 3.
This is a classic "wizard" or "multi-step form" pattern.

---

**Q8. How does the Web Speech API work in your project?**

A: I used two browser APIs:

1. SpeechSynthesis (Text-to-Speech) — makes the AI speak:
```js
const utterance = new SpeechSynthesisUtterance(text);
utterance.voice = selectedVoice; // Zira (female) or David (male)
utterance.rate = 0.95;
window.speechSynthesis.speak(utterance);
```

2. SpeechRecognition (Speech-to-Text) — captures user's voice:
```js
const recognition = new SpeechRecognition();
recognition.continuous = true;
recognition.onresult = (event) => {
  const transcript = event.results[event.results.length - 1][0].transcript;
  setAnswer(prev => prev + " " + transcript);
};
```

The key orchestration: when AI starts speaking, I stop the mic. When AI finishes,
I start the mic. This prevents the AI's voice from being captured as the user's answer.

---

**Q9. How did you implement dark mode?**

A: I used Tailwind CSS's dark mode with the class strategy. In main.jsx, before React
renders, I check localStorage for a saved theme preference:

```js
const savedTheme = localStorage.getItem("theme");
if (savedTheme === "dark") {
  document.documentElement.classList.add("dark");
}
```

Then in every component, I use dark: prefixed Tailwind classes like:
`className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white"`

This approach prevents the "flash of wrong theme" on page load.

---

**Q10. How does the PDF download work?**

A: I used jsPDF and jspdf-autotable libraries. The downloadPDF function:
1. Creates a new jsPDF document (A4, portrait)
2. Draws a dark header with the Prepnexa AI title
3. Adds a score summary box
4. Uses autoTable to create a metrics table (Confidence, Communication, Correctness)
5. Adds the AI advice paragraph
6. Uses autoTable again for the question-wise review table
7. Adds page numbers to every page
8. Calls doc.save() to trigger browser download

Everything is generated client-side — no server needed for PDF creation.

---

**Q11. What is Framer Motion and how did you use it?**

A: Framer Motion is an animation library for React. I used it for:
- Fade-in animations on page load: `initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}`
- Hover effects on cards: `whileHover={{ y: -4 }}`
- Button press feedback: `whileTap={{ scale: 0.98 }}`
- Smooth transitions between interview states

It makes the UI feel polished and professional without writing complex CSS animations.

---

## ═══════════════════════════════════════
## CATEGORY C: BACKEND QUESTIONS
## ═══════════════════════════════════════

**Q12. Explain your backend architecture.**

A: The backend follows the MVC pattern:
- Models (M): Mongoose schemas — User, Interview, Payment
- Controllers (C): Business logic — auth.controller, interview.controller, payment.controller
- Routes (V equivalent): Express routers that map URLs to controllers

The entry point is index.js which sets up Express, applies middleware (cors, json parser,
cookie-parser), mounts the 4 routers, and starts the server.

---

**Q13. Why did you use Express 5?**

A: Express 5 is the latest major version with better async error handling. In Express 4,
you had to wrap async route handlers in try-catch or use a wrapper. Express 5 natively
handles rejected promises in async route handlers, making the code cleaner.

---

**Q14. How does JWT authentication work in your project?**

A: JWT (JSON Web Token) is a stateless authentication mechanism.

1. On login, I create a token: `jwt.sign({ userId }, JWT_SECRET, { expiresIn: "7d" })`
2. I store it in an httpOnly cookie (not localStorage — safer against XSS)
3. On every protected request, the browser automatically sends the cookie
4. The isAuth middleware extracts and verifies the token:
   ```js
   const { token } = req.cookies;
   const verifyToken = jwt.verify(token, process.env.JWT_SECRET);
   req.userId = verifyToken.userId;
   ```
5. req.userId is then available in all controller functions

The token expires in 7 days. On logout, the cookie is cleared.

---

**Q15. What is Mongoose and why use it over raw MongoDB driver?**

A: Mongoose is an ODM (Object Document Mapper) for MongoDB. It provides:
- Schema validation — ensures data structure before saving
- Model methods — findById, findOne, create, updateOne, etc.
- Middleware hooks — pre/post save hooks
- Population — reference documents across collections
- Type casting — automatic conversion of types

Without Mongoose, you'd write raw MongoDB queries which are more verbose and have
no built-in validation.

---

**Q16. How does the credit system work?**

A: Each user has a credits field in MongoDB (default: 250). Each interview costs 50 credits.

Before generating questions, the server checks:
```js
if (user.credits < 50) {
  return res.status(400).json({ message: "Not enough credits. Minimum 50 required." });
}
```

After successfully generating questions:
```js
await User.updateOne({ _id: user._id }, { $inc: { credits: -50 } });
```

The $inc operator atomically decrements the credits, preventing race conditions.

---

**Q17. How does PDF parsing work on the backend?**

A: I used pdfjs-dist (the same library used in PDF.js browser extension).

1. Multer saves the uploaded file to /server/public/
2. I read the file as a Buffer: `fs.promises.readFile(filepath)`
3. Convert to Uint8Array (required by pdfjs)
4. Load the PDF: `pdfjsLib.getDocument({ data: uint8Array }).promise`
5. Iterate through each page, extract text content
6. Join all text, clean whitespace
7. Delete the file: `fs.unlinkSync(filepath)`

The file is always deleted after processing — even on error — to prevent disk buildup.

---

**Q18. How do you handle errors in your API?**

A: Every controller is wrapped in try-catch. On error, I return a structured JSON response:
```js
return res.status(500).json({ message: `Failed to create interview: ${error.message}` });
```

On the frontend, Axios catches HTTP errors and I display them in the UI:
```js
setError(error?.response?.data?.message || "Unable to start the interview right now.");
```

I also have specific status codes: 400 (bad request), 401 (unauthorized), 404 (not found),
500 (server error).

---

## ═══════════════════════════════════════
## CATEGORY D: DATABASE QUESTIONS
## ═══════════════════════════════════════

**Q19. Why did you choose MongoDB over SQL databases?**

A: MongoDB was the right choice for this project because:
1. The interview questions are stored as an array of subdocuments inside the Interview
   document — this is natural in MongoDB but requires a separate table in SQL
2. The schema can evolve easily — adding new fields doesn't require migrations
3. JSON-like documents match the JavaScript objects we work with
4. Mongoose provides a clean API that integrates well with Node.js

---

**Q20. Explain the Interview schema design.**

A: The Interview document uses an embedded subdocument pattern for questions:

```js
const questionsSchema = new mongoose.Schema({
  question: String,
  difficulty: String,
  timeLimit: Number,
  answer: String,
  feedback: String,
  score: { type: Number, default: 0 },
  confidence: { type: Number, default: 0 },
  communication: { type: Number, default: 0 },
  correctness: { type: Number, default: 0 }
});

const interviewSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  questions: [questionsSchema],
  finalScore: Number,
  status: { type: String, enum: ["Incompleted", "completed"] }
});
```

I chose embedded subdocuments over a separate Questions collection because questions
are always accessed together with their interview — there's no use case for querying
questions independently.

---

**Q21. How do you calculate the final score?**

A: After all 12 answers are submitted, the /finish endpoint calculates:

```js
interview.questions.forEach((q) => {
  totalScore += q.score || 0;
});
const finalScore = totalScore / totalQuestions; // average
interview.finalScore = finalScore;
interview.status = "completed";
await interview.save();
```

Each question's score is itself the average of confidence, communication, and correctness
(calculated by the AI). So the final score is effectively the average of 36 individual
AI scores.

---

## ═══════════════════════════════════════
## CATEGORY E: AI & OPENROUTER QUESTIONS
## ═══════════════════════════════════════

**Q22. What is OpenRouter and why did you use it instead of OpenAI directly?**

A: OpenRouter is an API gateway that provides unified access to multiple AI models
(GPT-4o, Claude, Llama, Gemini, etc.) through a single API key and endpoint.

I used it because:
1. Single API key for multiple models — easy to switch models
2. Often cheaper than direct OpenAI API
3. Same OpenAI-compatible API format — minimal code changes
4. Fallback options if one model is down

The model I'm using is openai/gpt-4o-mini — fast, cheap, and accurate enough for
interview question generation and answer evaluation.

---

**Q23. How do you ensure the AI returns valid JSON?**

A: Two strategies:

1. **Prompt engineering** — I explicitly tell the AI:
   "Return ONLY valid JSON in this exact format: {...}. Do not add explanations."

2. **Safe parsing with fallback:**
```js
function safeJsonParse(text) {
  try {
    return JSON.parse(text);
  } catch {
    // AI sometimes wraps JSON in ```json ... ``` markdown
    const objectMatch = text.match(/\{[\s\S]*\}/);
    if (objectMatch) return JSON.parse(objectMatch[0]);
    throw new Error("Invalid JSON returned by AI");
  }
}
```

This handles the common case where the AI wraps the JSON in markdown code blocks.

---

**Q24. How does the AI generate personalized questions?**

A: I build a detailed context prompt with the candidate's information:

```
Candidate Name: Manish Kumar
Role: Frontend Developer
Experience: 2 Years
Experience Level: junior
Interview Mode: Technical
Projects: E-commerce app, Portfolio website
Skills: React, Node.js, MongoDB
Resume: [full resume text]
```

The system prompt instructs the AI to follow a specific interview flow based on
experience level and mode, generate exactly 12 questions, escalate difficulty,
and sound like a real human interviewer — not robotic or textbook-like.

---

**Q25. How does the AI evaluate answers?**

A: For each answer, I send the question + answer to the AI with this prompt:

"Score the answer on Confidence (0-10), Communication (0-10), Correctness (0-10).
finalScore = average. Write 10-15 word feedback. Return ONLY JSON."

The AI returns:
```json
{
  "confidence": 7,
  "communication": 8,
  "correctness": 6,
  "finalScore": 7,
  "feedback": "Good explanation but could be more precise and structured."
}
```

I then store all these values in the question subdocument in MongoDB.

---

## ═══════════════════════════════════════
## CATEGORY F: PAYMENT QUESTIONS
## ═══════════════════════════════════════

**Q26. How does Razorpay integration work?**

A: The payment flow has two steps:

Step 1 — Create Order (backend):
```js
const order = await razorpay.orders.create({
  amount: 10000, // ₹100 in paise
  currency: "INR",
  receipt: `receipt_pro_${Date.now()}`
});
```

Step 2 — Verify Payment (backend):
After the user pays, Razorpay sends back three values. I verify them:
```js
const body = `${razorpay_order_id}|${razorpay_payment_id}`;
const expectedSignature = crypto
  .createHmac("sha256", RAZORPAY_KEY_SECRET)
  .update(body)
  .digest("hex");
```

If the signatures match, the payment is genuine and I add credits to the user.

---

**Q27. Why is signature verification important in payments?**

A: Without signature verification, anyone could send a fake POST request to
/api/payment/verify with made-up order_id and payment_id values and get free credits.

The HMAC-SHA256 signature is computed using the Razorpay secret key (which only
Razorpay and my server know). A fake request cannot produce the correct signature
without knowing the secret key. This is the standard way to verify webhook authenticity.

---

## ═══════════════════════════════════════
## CATEGORY G: SECURITY QUESTIONS
## ═══════════════════════════════════════

**Q28. Why did you store JWT in a cookie instead of localStorage?**

A: localStorage is accessible by JavaScript, making it vulnerable to XSS attacks.
If a malicious script runs on the page, it can steal the token from localStorage.

httpOnly cookies cannot be accessed by JavaScript at all — only the browser sends
them automatically with requests. This makes them significantly more secure for
storing authentication tokens.

I also set sameSite: "strict" which prevents the cookie from being sent in
cross-site requests, protecting against CSRF attacks.

---

**Q29. How do you protect routes on the backend?**

A: I have an isAuth middleware that runs before any protected controller:

```js
const isAuth = async (req, res, next) => {
  const { token } = req.cookies;
  if (!token) return res.status(401).json({ message: "Not authenticated" });
  const verifyToken = jwt.verify(token, process.env.JWT_SECRET);
  req.userId = verifyToken.userId;
  next();
};
```

In the routes file:
```js
router.post("/generate-questions", isAuth, generateQuestion);
router.get("/get-interview", isAuth, getMyInterviews);
```

Any request without a valid JWT cookie gets a 401 response.

---

**Q30. How do you handle environment variables?**

A: All sensitive values are stored in .env files (never committed to Git):
- Server: OPENROUTER_API_KEY, JWT_SECRET, RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, MONGODB_URI
- Client: VITE_FIREBASE_APIKEY, VITE_RAZORPAY_KEY_ID

I use dotenv on the server: `dotenv.config()` loads .env into process.env.
On the client, Vite automatically exposes variables prefixed with VITE_ via import.meta.env.

---

## ═══════════════════════════════════════
## CATEGORY H: GENERAL CS QUESTIONS
## ═══════════════════════════════════════

**Q31. What is REST API? Is your backend RESTful?**

A: REST (Representational State Transfer) is an architectural style for APIs. Key principles:
- Stateless — each request contains all needed information
- Resource-based URLs — /api/interview, /api/user
- HTTP methods — GET (read), POST (create), PUT (update), DELETE (delete)
- JSON responses

Yes, my backend is RESTful. I use GET for fetching data and POST for creating/modifying.
The server is stateless — authentication state is carried in the JWT cookie with each request.

---

**Q32. What is CORS and why did you configure it?**

A: CORS (Cross-Origin Resource Sharing) is a browser security feature that blocks
requests from a different origin (domain/port) by default.

My frontend runs on localhost:5173 and backend on localhost:8000 — different ports,
so the browser blocks requests. I configured CORS on the server:

```js
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true // required for cookies to work cross-origin
}));
```

`credentials: true` is essential — without it, cookies won't be sent with cross-origin requests.

---

**Q33. What is the difference between SQL and NoSQL?**

A: SQL databases (MySQL, PostgreSQL) store data in tables with fixed schemas and use
SQL for queries. They're great for relational data with complex joins.

NoSQL databases (MongoDB) store data as documents (JSON-like), have flexible schemas,
and scale horizontally. They're great for hierarchical data, rapid development, and
when the schema evolves frequently.

For Prepnexa AI, MongoDB was better because interview questions are naturally nested
inside interview documents — this would require multiple tables and joins in SQL.

---

**Q34. What is async/await and why is it important in your project?**

A: async/await is syntactic sugar over Promises that makes asynchronous code look
synchronous and easier to read.

In my project, almost everything is async:
- Database queries (await User.findById())
- AI API calls (await askAi(messages))
- File operations (await fs.promises.readFile())
- Payment API calls (await razorpay.orders.create())

Without async/await, I'd have deeply nested .then() chains (callback hell).
With async/await, the code reads top-to-bottom like synchronous code.

---

**Q35. What is the difference between == and === in JavaScript?**

A: == (loose equality) compares values after type coercion: `"5" == 5` is true.
=== (strict equality) compares both value and type: `"5" === 5` is false.

In my project, I always use === to avoid unexpected type coercion bugs.

---

**Q36. What is useEffect in React and how did you use it?**

A: useEffect is a React hook that runs side effects after render. It takes a callback
and a dependency array.

In my project I used it for:
1. Fetching current user on app load (App.jsx):
```js
useEffect(() => {
  const getUser = async () => {
    const result = await axios.get(ServerUrl + "/api/user/current-user", {withCredentials: true});
    dispatch(setUserData(result.data));
  };
  getUser();
}, [dispatch]); // runs once on mount
```

2. Starting the timer in Step2Interview when a new question loads
3. Setting up and cleaning up SpeechRecognition
4. Auto-closing AuthModal when user logs in

---

**Q37. What is useMemo and why did you use it?**

A: useMemo memoizes the result of a computation so it's not recalculated on every render.

In InterviewPage.jsx:
```js
const steps = useMemo(() => [
  { id: 1, label: "Setup", ... },
  { id: 2, label: "Session", ... },
  { id: 3, label: "Report", ... }
], []); // empty deps = computed once, never again
```

The steps array never changes, so wrapping it in useMemo prevents it from being
recreated on every render — a small but good practice.

---

**Q38. What is useRef and how did you use it?**

A: useRef creates a mutable reference that persists across renders without causing
re-renders when changed.

In Step2Interview.jsx I used multiple refs:
- `videoRef` — direct DOM access to the video element (play/pause)
- `recognitionRef` — holds the SpeechRecognition instance
- `answerRef` — holds the current answer text (accessible in async callbacks without stale closure)
- `speakingRef` — tracks if AI is currently speaking (used in event handlers)
- `finishingRef` — prevents double-finishing the interview

The key insight: state updates are async and can cause stale closures in event handlers.
Refs are synchronous and always have the latest value.

---

**Q39. What is the difference between props and state in React?**

A: Props are read-only data passed from parent to child components.
State is mutable data managed within a component.

Example from my project:
- `interviewData` is passed as a prop from InterviewPage to Step2Interview
- `currentIndex`, `answer`, `timeLeft` are state inside Step2Interview

When state changes, the component re-renders. Props changing also causes re-render
but the child cannot modify props directly.

---

**Q40. What is Vite and why is it better than Create React App?**

A: Vite is a modern build tool that uses native ES modules in development.

Advantages over CRA:
1. Instant server start — no bundling in dev mode, just serves files directly
2. Hot Module Replacement (HMR) is near-instant
3. Faster production builds using Rollup
4. Smaller bundle sizes
5. Better TypeScript support out of the box

CRA uses Webpack which bundles everything before serving — slow for large projects.

---

## ═══════════════════════════════════════
## CATEGORY I: TRICKY / DEEP QUESTIONS
## ═══════════════════════════════════════

**Q41. How do you prevent a user from submitting an answer twice?**

A: I use the `isSubmitting` state flag:
```js
const submitAnswer = async (isAutoSubmit = false) => {
  if (isSubmitting || !currentQuestion || isTransitioning) return; // guard
  setIsSubmitting(true);
  // ... submit logic
  setIsSubmitting(false);
};
```

The button is also disabled while submitting:
```jsx
<button disabled={isSubmitting || isTransitioning || isFinishing}>Submit</button>
```

For the finish interview function, I use a ref (`finishingRef.current`) instead of
state because refs are synchronous and prevent the double-call even in async contexts.

---

**Q42. What happens if the AI returns fewer than 12 questions?**

A: I have a validation check:
```js
if (normalizedQuestions.length < QUESTION_COUNT) {
  return res.status(500).json({ message: "AI returned fewer questions than expected." });
}
```

The frontend shows an error and the user can try again. Credits are not deducted
until after successful question generation.

---

**Q43. How do you handle the case where the browser doesn't support Speech API?**

A: I check for support on component mount:
```js
useEffect(() => {
  const speechRecognitionSupported = "webkitSpeechRecognition" in window || "SpeechRecognition" in window;
  const speechSynthesisSupported = "speechSynthesis" in window;
  if (!speechRecognitionSupported || !speechSynthesisSupported) {
    setSpeechSupported(false);
  }
}, []);
```

If not supported, I show a warning banner:
"Voice features are limited in this browser. You can still type and submit answers manually."

The interview still works — users can type their answers in the textarea.

---

**Q44. How do you prevent the interview from finishing twice?**

A: I use a ref (not state) for this:
```js
const finishingRef = useRef(false);

const finishInterview = async () => {
  if (finishingRef.current) return; // already finishing
  finishingRef.current = true;
  // ... finish logic
};
```

I use a ref instead of state because the check needs to be synchronous and immediate.
State updates are batched and async — by the time the state update processes, the
function might have been called twice already.

---

**Q45. What would you improve if you had more time?**

A: Several things:
1. Add refresh token mechanism — currently JWT expires after 7 days and user must re-login
2. Add proper route guards on the frontend — currently unprotected routes are accessible
3. Add rate limiting on the backend — prevent API abuse
4. Store interview state in sessionStorage — so refreshing doesn't lose progress
5. Add WebSocket for real-time features — like live typing indicators
6. Write unit tests for controllers and integration tests for API endpoints
7. Add proper logging with Winston or Morgan
8. Implement the Mixed interview mode (currently only HR and Technical work)

---

# END OF DOCUMENT

**Document prepared for:** Prepnexa AI Project Report & Viva Preparation
**Total Sections:** 16
**Total Interview Q&As:** 45
**Coverage:** Frontend, Backend, Database, AI, Payments, Security, General CS

---
