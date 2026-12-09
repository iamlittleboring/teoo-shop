import { lazy } from "react";
import { createBrowserRouter } from "react-router-dom";

import { BASENAME } from "@shared/config/i18n";

import Layout from "./layout";
import RouteError from "./route-error";

const Home = lazy(() => import("@pages/Home"));
const Catalog = lazy(() => import("@pages/Catalog"));
const Product = lazy(() => import("@pages/Product"));
const Checkout = lazy(() => import("@pages/Checkout"));
const OrderConfirmation = lazy(() => import("@pages/OrderConfirmation"));
const Account = lazy(() => import("@pages/Account"));
const Terms = lazy(() => import("@pages/Terms"));
const Privacy = lazy(() => import("@pages/Privacy"));
const Returns = lazy(() => import("@pages/Returns"));
const NotFound = lazy(() => import("@pages/NotFound"));

const router = createBrowserRouter(
    [
        {
            path: "/",
            element: <Layout />,
            errorElement: <RouteError />,
            children: [
                { index: true, element: <Home /> },
                { path: "shop", element: <Catalog /> },
                { path: "search", element: <Catalog /> },
                { path: "collection/:slug", element: <Catalog /> },
                { path: "category/:category", element: <Catalog /> },
                { path: "product/:handle", element: <Product /> },
                { path: "checkout", element: <Checkout /> },
                { path: "order-confirmation", element: <OrderConfirmation /> },
                { path: "account", element: <Account /> },
                { path: "terms", element: <Terms /> },
                { path: "privacy", element: <Privacy /> },
                { path: "returns", element: <Returns /> },
                { path: "*", element: <NotFound /> },
            ],
        },
    ],
    { basename: BASENAME }
);

export default router;
