# Elegance - Premium Fashion E-Commerce Platform 🌟

A modern, ultra-premium full-stack e-commerce web application redefining the digital fashion experience. Built with a focus on immersive user interfaces, cinematic animations, and a robust backend. 

This repository contains both the **React Frontend** and the **Laravel Backend** in a unified monorepo structure.

## ✨ Key Features

### 🎨 Frontend (UI/UX)
*   **Immersive Aesthetics:** Cinematic film grain effects and glowing background orbs for a premium, breathing interface.
*   **Advanced Animations:** Staggered text reveals, 3D tilt product cards, and magnetic interactive buttons powered by Framer Motion.
*   **Buttery Smooth Scrolling:** Integrated Lenis scroll for a native, fluid scrolling experience.
*   **Custom Progress Cursor:** A dynamic, scroll-tracking custom cursor that replaces the default pointer.
*   **Dynamic Cart System:** Fully functional slide-out cart sidebar with real-time state management.

### ⚙️ Backend (API & Database)
*   **RESTful API:** Robust Laravel 11 backend serving dynamic product data.
*   **Database Integration:** Seamless MySQL connection for managing inventory and product details.
*   **Secure & Scalable:** Structured using Laravel's MVC architecture and Eloquent ORM.

## 🛠️ Tech Stack

**Frontend:**
*   React.js
*   Tailwind CSS
*   Framer Motion (Animations)
*   Lenis (Smooth Scrolling)

**Backend:**
*   Laravel 11
*   PHP
*   MySQL

## 📂 Project Structure
Since this is a full-stack repository, the project is structured as follows:
(Note: Replace these folder names if yours are different)
*   `/frontend` - Contains the React Vite application.
*   `/backend` - Contains the Laravel API.

## 🚀 Getting Started

Follow these steps to run the project locally.

### 1. Backend Setup (Laravel)
Navigate to your backend directory and run the following commands:
```bash
composer install
cp .env.example .env
php artisan key:generate
