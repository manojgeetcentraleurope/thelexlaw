# TheLexLaw - System Overview

## 🤖 AI Legal Chat
- AI-powered legal assistant for Indian law queries
- Detects legal domain, location, urgency from user questions
- Smart lawyer referral system integrated into chat responses
- Floating WhatsApp fallback button with pre-filled messages

## 👨‍⚖️ Lawyer Directory (Public)
- Browse verified & premium lawyers at `/lawyers`
- Advanced filters: Specialization, Location, Court Level, Experience, Fee Range, Languages
- Premium lawyers featured first in results
- Individual lawyer profiles at `/lawyers/:id` with Schema.org SEO markup
- Similar lawyers recommendation engine
- Contact via WhatsApp, Phone, or Email with analytics tracking

## 🔐 Admin Panel (`/admin`)
- Password-protected admin dashboard
- **Dashboard:** Total lawyers, verified/unverified counts, premium stats, pending verifications, recent registrations
- **Lawyer Management:** Add, Edit, Delete lawyers with comprehensive forms
- **Filters & Search:** By name, city, specialization, state, verification & premium status
- **Bulk Actions:** Verify selected lawyers
- **Pagination:** 20 lawyers per page

## 📚 Legal Resources
- **Bare Acts Library:** Browse and read Indian legal statutes
- **IPC Explorer:** Navigate Indian Penal Code sections
- **Case Library:** Sample legal case studies
- **Legal Templates:** Downloadable legal document templates
- **Blog:** Legal articles with admin editor

## 🗄️ Database Tables
- `lawyers` — Full lawyer profiles with GIN-indexed arrays for specializations, court levels, languages
- `chat_analytics` — Tracks referral events (views, contacts, AI referrals)
- `blogs` / `blog_categories` — Blog content management
- `admin_profiles` — Admin user profiles
- `user_roles` — Role-based access control (admin, editor, user)

## 🛠️ Tech Stack
- **Frontend:** React + TypeScript + Vite + Tailwind CSS + shadcn/ui
- **Backend:** Lovable Cloud (Supabase)
- **AI Chat:** Edge function (`legal-chat`)
- **Icons:** Lucide React
- **State:** TanStack React Query

## 📊 Monetization
- Premium lawyer plans: Monthly ₹999, Quarterly ₹2,499, Annual ₹9,999
- Premium lawyers get priority placement in directory & AI referrals
- Profile view, contact click, and AI referral tracking per lawyer

## 🌐 SEO
- SEO meta tags on all pages via `react-helmet-async`
- JSON-LD structured data on lawyer profiles
- Sitemap & robots.txt configured
