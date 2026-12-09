// Presale data comes from the preorder module linked to variants. A variant is on
// presale when status is "enabled" and available_date is still in the future.
const isLivePreorder = (preorder) => {
    if (preorder?.status !== "enabled") {
        return false;
    }

    return new Date(preorder.available_date).getTime() > Date.now();
};

// Presale phase: announced with a countdown before starts_at, orderable until available_date (stock arrives).
const presaleOf = (preorder, now = Date.now()) => {
    if (!preorder) {
        return null;
    }

    const start = Date.parse(preorder.starts_at);
    const end = Date.parse(preorder.available_date);
    const isUpcoming = Number.isFinite(start) && start > now;

    if (isUpcoming) {
        return { phase: "upcoming", target: start, startsAt: start, endsAt: end };
    }

    return { phase: "open", target: end, startsAt: null, endsAt: end };
};

export { isLivePreorder, presaleOf };
