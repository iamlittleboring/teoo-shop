const ZOOM_SCALE = 2;

// Mouse-only zoom: the photo is scaled around the pointer.
const zoomIn = (event) => {
    const image = event.currentTarget.querySelector("img");

    if (!image || event.pointerType !== "mouse") {
        return;
    }

    const box = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * 100;
    const y = ((event.clientY - box.top) / box.height) * 100;

    image.style.transformOrigin = `${x}% ${y}%`;
    image.style.transform = `scale(${ZOOM_SCALE})`;
};

const zoomOut = (event) => {
    const image = event.currentTarget.querySelector("img");

    if (image) {
        image.style.transform = "";
    }
};

export { zoomIn, zoomOut };
