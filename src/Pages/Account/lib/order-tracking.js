const getTrackingUrl = (label) => {
    // Admin saves "#" when the URL field is left empty, so only a real link overrides the carrier's page.
    if (/^https?:\/\//.test(label.tracking_url || "")) {
        return label.tracking_url;
    }

    return `https://novaposhta.ua/tracking/${encodeURIComponent(label.tracking_number)}`;
};

// Tracking numbers entered in admin when the order is marked as shipped, linked to Nova Poshta tracking.
const getParcels = (order) => {
    return (order.fulfillments || [])
        .flatMap((fulfillment) => fulfillment.labels || [])
        .filter((label) => label.tracking_number)
        .map((label) => ({ number: label.tracking_number, url: getTrackingUrl(label) }));
};

// Nova Poshta sends "dd.mm.yyyy HH:MM:SS" or "dd-mm-yyyy HH:MM:SS" → "dd.mm.yyyy".
const formatNpDate = (value) => String(value || "").split(" ")[0].replaceAll("-", ".");

export { formatNpDate, getParcels };
