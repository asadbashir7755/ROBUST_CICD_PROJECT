# The Ultimate Platform for Furnished Home Rentals

---

## Project Overview

The **Ultimate Platform for Furnished Home Rentals** is a feature-rich web application designed to simplify the process of finding, booking, and managing furnished homes. Built with the **MERN stack** (MongoDB, Express.js, React.js, Node.js), the platform ensures scalability, speed, and a modern user experience.

Key differentiators include **AI-powered recommendations**, **real-time availability tracking**, **secure payment processing**, and a robust **admin panel** for property management.

---

## Developers

* **Created By:** Asad Bashir & Saqib Mumtaz
* **Lead Developer:** Asad Bashir
  *Asad is a mid-level MERN Stack developer with strong expertise in building scalable web applications. He is currently a 7th-semester Computer Science student at the University of Azad Jammu and Kashmir, aiming to transition into DevOps engineering. Passionate about delivering high-quality code and user-focused solutions.*

---

## Features

### User Features

* **Advanced Search & Filters:** Find homes based on location, budget, amenities, and more.
* **Real-Time Availability:** Prevent double-booking with dynamic property status updates.
* **Secure Booking & Payments:** Integrated Stripe/PayPal for safe transactions.
* **AI Assistant:** Personalized recommendations, rental guidance, and instant support.
* **Favorites List:** Save preferred properties for quick access.
* **User Reviews:** Tenants can rate and review properties post-stay.

### Landlord/Admin Features

* **Property Management:** Add, edit, or remove listings with images, pricing, and amenities.
* **Reservation Management:** View, approve, or cancel bookings.
* **User Management:** Change roles, remove accounts, or view profiles.
* **Contact Messages Handling:** Respond to inquiries directly from the admin panel.

---

## Platform Screenshots & Features Walkthrough

Below are key screenshots from the platform, each illustrating a core feature or interface. Descriptions are provided to guide you through the user and admin experience.

1. **Login Page**  
   The entry point for all users. Secure authentication ensures only registered users can access the platform.
   
   ![Login Page](website-images/1.login.PNG)

2. **Signup Page**  
   New users can quickly register by providing essential details, enabling access to all platform features.
   
   ![Signup Page](website-images/1.signup.png)

3. **Home Page**  
   The main landing page after login or signup. Here, users are greeted with featured listings, search options, and quick access to platform highlights, making it easy to start exploring available furnished homes.
   
   ![Home Page](website-images/3.home.png)

4. **Chat Assistant - Developer Info**  
   The AI-powered chat assistant introduces itself and provides information about the development team and platform capabilities.
   
   ![Chat Assistant - Available Homes Info](website-images/4.1.chatbot.PNG)

5. **Chat Assistant - Feature Info**  
   Users can interact with the chat assistant to learn about platform features, get recommendations, and receive instant support.
   
   ![Chat Assistant - Feature Info](website-images/4.2.chatbot.PNG)

6. **New Properties with Chat Assistant**  
   The chat assistant helps users discover new property listings, making the search process more interactive and efficient.
   
   ![New Properties with Chat Assistant](website-images/4.3.chatbot.PNG)

7. **Featured Properties Page**  
   Highlights premium and recommended properties, allowing users to quickly find top-rated furnished homes.
   
   ![Featured Properties Page](website-images/5.featuredproperties.png)

8. **Contact Us Page**  
   Users can reach out for support, inquiries, or feedback directly through this dedicated contact interface.
   
   ![Contact Us Page](website-images/7.contactus.png)

9. **Admin Dashboard**  
   The central hub for administrators, providing an overview of platform activity, quick stats, and navigation to management tools.
   
   ![Admin Dashboard](website-images/8.dashboardhome.PNG)

10. **Manage Users Page**  
    Admins can view, edit, or remove user accounts, assign roles, and monitor user activity for security and support.
    
    ![Manage Users Page](website-images/9.dashboard_manageuser.PNG)

11. **List Items (Manage Items)**  
    Landlords and admins can add, edit, or remove property listings, including images, pricing, and amenities.
    
    ![Amenities Selection](website-images/10.dashboard_manageitem.png)

12. **Listed Properties View**  
    Displays all properties currently listed on the platform, with options to filter, sort, and manage each listing.
    
    ![Multiple Properties View](website-images/11.dashboard_listeditems.png)

13. **Single Property View (Listed Item)**  
    Detailed view of a single property, showcasing images, amenities, pricing, and booking options.
    
    ![Single Property View](website-images/11.dashboard_listeditems2.png)

14. **All Reservations Page**  
    Admins and landlords can review all bookings, approve or cancel reservations, and monitor occupancy status.
    
    ![All Reservations Page](website-images/12.reservations.png)

15. **Contact Messages Panel**  
    Centralized panel for managing user inquiries and messages, enabling prompt responses and efficient communication.
    
    ![Contact Messages Panel](website-images/13.contactmessages.PNG)

---

## Tools & Technologies

* **Frontend:** React.js (Vite)
* **Backend:** Node.js, Express.js
* **Database:** PostgreSQL (with Sequelize ORM)
* **AI/ML:** Groq API (Chatbot with FAQ context)
* **Payments:** Stripe

---

## Installation & Setup

### Local Development

1. **Clone repository**
   ```bash
   git clone <repo-url>
   cd FinalYearProject-v1
   ```

2. **Backend Setup**
   ```bash
   cd Backend
   npm install
   # Create .env with values: DB_HOST, DB_USER, DB_PASSWORD, GROQ_API_KEY, etc.
   npm run dev
   ```

3. **Frontend Setup**
   ```bash
   cd "Frontend/Furnished Home Rental"
   npm install
   npm run dev
   ```

---

## Production Deployment

### 1. Docker (Recommended)
You can deploy the entire stack using Docker Compose:
```bash
docker-compose up --build -d
```
Ensure you update the environment variables in `docker-compose.yml`.

### 2. CI/CD with GitHub Actions
The project includes a `.github/workflows/main.yml` file that:
1. Runs Backend & Frontend tests.
2. Builds Docker images on every push to `main`.
3. Pushes images to DockerHub (requires `DOCKERHUB_USERNAME` and `DOCKERHUB_TOKEN` secrets in GitHub).

### 3. Manual Deployment
- **Backend:** Host on AWS EC2, Heroku, or Render. Use `npm start`.
- **Database:** Use AWS RDS (PostgreSQL) as configured in the project.
- **Frontend:** Build with `npm run build` and serve static files from `dist/` using Nginx or Vercel/Netlify.


---

## Usage

1. **Sign up or log in** to the platform.
2. **Search and filter** furnished homes according to your needs.
3. **View property details** and check availability.
4. **Book a property** securely.
5. **Manage your reservations** and view booking history.
6. **Interact with the AI Assistant** for support and recommendations.

---

## License

This project is for academic and demonstration purposes as part of the Undergraduate Final Year Project at the **University of Azad Jammu and Kashmir, Department of Computer Science & Information Technology**.

---

## Contact

For more details, please reach out via the **Contact Us** page within the platform.
