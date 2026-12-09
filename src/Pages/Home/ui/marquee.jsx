import { Asterisk, Pause, Play } from "@phosphor-icons/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import Styled from "./styled";

// Service facts running across the page; the second copy makes the loop seamless.
const Marquee = () => {
    const { t } = useTranslation();
    const [isPaused, setIsPaused] = useState(false);
    const facts = t("home.marquee", { returnObjects: true });

    const renderRow = (copy) => {
        return facts.map((fact, index) => (
            <span key={`${copy}-${index}`} aria-hidden={copy > 0 || undefined}>
                {fact}
                <Asterisk size={16} weight="bold" />
            </span>
        ));
    };

    const handleOnToggle = () => {
        setIsPaused((paused) => !paused);
    };

    return (
        <Styled.MarqueeBand>
            <Styled.MarqueeRow $paused={isPaused}>
                {renderRow(0)}
                {renderRow(1)}
            </Styled.MarqueeRow>
            <Styled.MarqueeToggle aria-label={t(isPaused ? "home.play" : "home.pause")} onClick={handleOnToggle}>
                {isPaused ? <Play size={16} weight="fill" /> : <Pause size={16} weight="fill" />}
            </Styled.MarqueeToggle>
        </Styled.MarqueeBand>
    );
};

export default Marquee;
