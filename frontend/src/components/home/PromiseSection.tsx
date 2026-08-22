import SectionTitle from "../common/SectionTitle";
import QuoteBlock from "../common/QuoteBlock";
import "./PromiseSection.css";

const PromiseSection = () => {

    return (

        <section className="promise-section">

            <SectionTitle

                tamil="எங்கள் வாக்குறுதி"

                english="Our Promise"

            />

            <QuoteBlock

                tamil="நாங்கள் பயத்தை விதைக்க வரவில்லை...

நம்பிக்கையை விதைக்க வந்துள்ளோம்."

                english="We do not claim to change destiny.

Our purpose is to help you understand your life's journey with greater clarity."

            />

        </section>

    );

};

export default PromiseSection;