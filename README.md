# 🚗 SWEP - Car Rental Management System

[![.NET](https://img.shields.io/badge/.NET%20Core-8.0-purple.svg)](https://dotnet.microsoft.com/)
[![React](https://img.shields.io/badge/React-18-blue.svg)](https://react.dev/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

An end-to-end, enterprise-grade web platform for online car rental bookings, fleet scheduling, multi-booking contract management, and financial reporting.

---

## 📖 Table of Contents
- [Overview](#-overview)
- [Key Features](#-key-features)
- [System Architecture & Tech Stack](#-system-architecture--tech-stack)
- [Database Design](#-database-design)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Backend Setup](#backend-setup)
  - [Frontend Setup](#frontend-setup)
- [Team & Contributors](#-team--contributors)

---

## 🌟 Overview

**SWEP Car Rental System** streamlines and digitizes traditional car rental business operations. The application bridges customers and rental administrators through an automated booking, vehicle allocation, and digital contract execution lifecycle, avoiding scheduling conflicts and manual overhead.

---

## ✨ Key Features

### 👤 Customer (Storefront)
* **Account Management:** User registration, JWT-based authentication, profile settings, and avatar upload.
* **Vehicle Catalog:** Search and filter available cars by type (4, 8, 16, 30, 45 seats), brand, and dynamic pricing.
* **Online Booking Flow:** Select pick-up/return dates, check real-time availability, and submit booking requests.
* **History & Contracts:** Review personal booking history and track digital rental contract statuses.

### 🛡️ Administrator (Admin Portal)
* **Analytics Dashboard:** Visual indicators and charts for total revenue, monthly trends, active rentals, and top rented vehicles.
* **Fleet Management:** Complete CRUD operations for vehicles, brands, models, seat capacities, and daily price lists.
* **Booking Approval:** Process pending booking orders, review schedules, and confirm reservations.
* **Contract Engine:** 
  * Automatically allocate idle/available vehicles.
  * Aggregate multiple booking requests into a single digital contract.
  * Record 50% initial deposit and final 50% settlement.
* **Reporting & Export:** Generate downloadable digital contracts and financial summary reports in PDF format using QuestPDF.

---

## 🛠️ System Architecture & Tech Stack

The system is built using a decoupled **Client-Server (SPA & REST API)** architecture:

* **Backend:** 
  * **Framework:** ASP.NET Core Web API (C#)
  * **ORM:** Entity Framework Core (Code-First / Migrations)
  * **Security:** JWT (JSON Web Tokens) Authentication, Role-based Authorization (Admin / Customer)
  * **PDF Generation:** QuestPDF
  * **Utilities:** SMTP Email Notifications
* **Frontend:** 
  * **Library:** ReactJS (Single Page Application)
  * **UI Framework:** Material-UI (MUI) / Responsive Layout
  * **State & API Client:** Axios, React Router
* **Database:** Microsoft SQL Server
* **Project Management:** Agile / Scrum (GitHub version control, Sprints, Backlogs)

---

## 🗄️ Database Design

Core entities designed with ACID compliance and relational integrity:
* `Users` & `Roles` (Authentication & RBAC)
* `Customers` & `UserProfiles` (Extended personal and contact information)
* `Vehicles` & `VehicleTypes` (Fleet specification and status tracking)
* `PriceLists` (Date-ranged price configurations)
* `Bookings` (Customer reservation requests)
* `RentalContracts` & `RentalContractDetails` (Binding contracts and assigned vehicles)
* `Payments` (Deposit & full settlement transaction tracking)

---

## 🚀 Getting Started

### Prerequisites
* [.NET 8.0 SDK](https://dotnet.microsoft.com/download)
* [Node.js](https://nodejs.org/) (v18 or newer) & npm
* [Microsoft SQL Server](https://www.microsoft.com/en-us/sql-server) (LocalDB, Express, or standard edition)
* [Visual Studio 2022](https://visualstudio.microsoft.com/) or [VS Code](https://code.visualstudio.com/)

---

### Backend Setup

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/your-username/SWEP-CarRental.git](https://github.com/your-username/SWEP-CarRental.git)
   cd SWEP-CarRental/Backend
