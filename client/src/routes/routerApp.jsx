import { createBrowserRouter, Navigate, RouterProvider } from "react-router-dom";
import { routeList } from "./routeList";

// basename mengikuti `base` di vite.config.js ("/yellow-sheets/" -> "/yellow-sheets")
const basename = import.meta.env.BASE_URL.replace(/\/$/, "");

const router = createBrowserRouter(
  [
    ...routeList.map(({ path, element: Element }) => ({ path, element: <Element /> })),
    { path: "*", element: <Navigate to="/" replace /> },
  ],
  { basename },
);

export default function RouterApp() {
  return <RouterProvider router={router} />;
}
