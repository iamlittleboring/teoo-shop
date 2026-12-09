const isSizeOption = (title) => /розмір|размер|size|rozmiar/i.test(title);

const isColorOption = (title) => /колір|цвет|color|kolor/i.test(title);

const matchesOption = (variant, title, value) => {
    return variant.options.some((option) => option.title === title && option.value === value);
};

const pickVariant = (variants, selected) => {
    const chosenOptions = Object.entries(selected).filter(([, value]) => value);

    const variant = variants.find((item) =>
        chosenOptions.every(([title, value]) => matchesOption(item, title, value))
    );

    return variant || null;
};

export { isColorOption, isSizeOption, matchesOption, pickVariant };
