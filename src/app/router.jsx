import { lazy } from "react";
import { createBrowserRouter } from "react-router-dom";

import { BASENAME } from "../i18n";
import { Layout } from "./Layout";
import { RouteError } from "./RouteError";

const Home = lazy(() => import("../pages/Home"));
const Catalog = lazy(() => import("../pages/Catalog"));
const Product = lazy(() => import("../pages/Product"));
const Checkout = lazy(() => import("../pages/Checkout"));
const OrderConfirmation = lazy(() => import("../pages/OrderConfirmation"));
const Account = lazy(() => import("../pages/Account"));
const Legal = lazy(() => import("../pages/Legal"));
const NotFound = lazy(() => import("../pages/NotFound"));

const router = createBrowserRouter([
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
            { path: "terms", element: <Legal doc="terms" /> },
            { path: "privacy", element: <Legal doc="privacy" /> },
            { path: "returns", element: <Legal doc="returns" /> },
            { path: "*", element: <NotFound /> },
        ],
    },
], { basename: BASENAME });

export { router };
