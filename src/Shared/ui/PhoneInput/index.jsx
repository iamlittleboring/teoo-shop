import { Input } from "@shared/styles";
import { formatPhone } from "@shared/lib/format-phone";

const PHONE_PREFIX = "+380";
const PHONE_EXAMPLE = "+380 67 123 45 67";

// Puts the caret back after `digitsAfter` digits from the end: React moves it to the end when the text is reformatted.
const restoreCaret = (input, digitsAfter) => {
    let position = input.value.length;
    let digitsLeft = digitsAfter;

    while (position > 0 && digitsLeft > 0) {
        if (/\d/.test(input.value[position - 1])) {
            digitsLeft -= 1;
        }

        position -= 1;
    }

    input.setSelectionRange(position, position);
};

// Ukrainian mobile numbers only; the value passed on has no spaces: "+380671234567".
const PhoneInput = ({ value, onChange, ...props }) => {
    const shownValue = formatPhone(value) || value;

    const handleOnChange = ({ target }) => {
        // An edit that breaks the "+380" prefix is ignored.
        const breaksPrefix = shownValue.startsWith(PHONE_PREFIX) && /^\+(?!380)/.test(target.value);

        if (breaksPrefix) {
            return;
        }

        const digitsAfter = target.value.slice(target.selectionStart).replace(/\D/g, "").length;

        onChange(formatPhone(target.value).replace(/ /g, ""));
        requestAnimationFrame(() => restoreCaret(target, digitsAfter));
    };

    return (
        <Input
            {...props}
            type="tel"
            placeholder={PHONE_EXAMPLE}
            pattern="\+380 [3-9]\d \d{3} \d{2} \d{2}"
            title={PHONE_EXAMPLE}
            value={shownValue}
            onChange={handleOnChange}
        />
    );
};

export default PhoneInput;
