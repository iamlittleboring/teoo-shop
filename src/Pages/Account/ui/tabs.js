import DeliveryTab from "./delivery-tab";
import EmailsTab from "./emails-tab";
import OrdersTab from "./orders-tab";
import ProfileTab from "./profile-tab";
import SecurityTab from "./security-tab";

const TABS = {
    orders: OrdersTab,
    profile: ProfileTab,
    delivery: DeliveryTab,
    emails: EmailsTab,
    security: SecurityTab,
};

export default TABS;
