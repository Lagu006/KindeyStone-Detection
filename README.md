# Kidney Stone Clarity MEAN

Full end-to-end MEAN stack rebuild of the project.

## Stack

- Angular frontend with standalone components
- Express and Node.js backend
- MongoDB with Mongoose models
- JWT authentication
- Multer-based image upload flow

## Main features

- Register and login
- Protected Angular dashboard
- Upload a real image file to Express
- Generate and save analysis data in MongoDB
- View saved history with uploaded thumbnails

## Run

1. Copy `.env.example` to `.env` in the `backend` folder.
2. Make sure MongoDB is running locally or update `MONGO_URI` in `backend/.env`.
3. From root run:
   - `npm run install`
4. Start backend:
   - `npm run backend:dev`
5. Start frontend:
   - `npm run frontend`
6. Or run both together:
   - `npm run dev`

Frontend: `http://localhost:8080`
Backend: `http://localhost:5000`
