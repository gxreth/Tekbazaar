TekBazaar Frontend

TekBazaar is a React application built with Vite and React Router. It provides the frontend foundation for the TekBazaar marketplace.

Technologies

* React
* Vite
* React Router
* JavaScript
* CSS

Pages and Routes

* Home: /
* Browse listings: /browse (filters in the address, for example /browse?search=rice&category=Food)
* Listing details: /listings/:id
* Saved items: /saved
* Cart: /cart
* Checkout: /checkout
* Seller dashboard: /seller
* Admin panel: /admin
* Login: /login
* Sign up: /signup

Additional seller listing and order pages will be integrated as development continues.

Setup Instructions

1. Requirements

Install Node.js and npm.

2. Install dependencies

From the project root, navigate to the frontend directory:

cd frontend
npm install

3. Configure environment variables

Create a .env file inside the frontend directory.

Add:

VITE_API_URL=http://localhost:5000/api

The backend must be running locally for API requests to work.

Do not commit the .env file. It is ignored by Git.

4. Start the development server

npm run dev

Open the local URL displayed in your terminal, usually:

http://localhost:5173

5. Build for production

npm run build

The production files will be generated in the dist directory.

Project Structure

frontend/
├── public/
├── src/
│   ├── api/
│   ├── assets/
│   ├── components/
│   ├── context/
│   ├── pages/
│   └── styles/
├── .env.example
├── package.json
└── README.md

Development Team

* Frontend foundation: Owusu Andrews Amoaye
* Frontend development: Nyamekye Blessing Yaw and Antwi Caleb Dwamena
* Design: Joshua Kojo Ackon