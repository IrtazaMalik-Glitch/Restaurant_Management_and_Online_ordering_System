// pages/Contact.jsx
import { RESTAURANT } from "../utils/restaurantInfo";
import PageHeader from "../components/PageHeader";
import Reveal from "../components/Reveal";

function Contact() {
  return (
    <div>
      <PageHeader label="Get in touch" title="Contact Us" subtitle="Have a question or a large order? We would love to hear from you." />
      <div className="container page">

      <div className="offer-grid">
        <div className="info-card">
          <span className="offer-icon">📍</span>
          <h3>Address</h3>
          <p>{RESTAURANT.address}</p>
          <a className="btn btn-outline btn-sm" href={RESTAURANT.mapLink} target="_blank" rel="noreferrer">
            Open in Maps
          </a>
        </div>
        <div className="info-card">
          <span className="offer-icon">📞</span>
          <h3>Phone</h3>
          <p>{RESTAURANT.phone}<br />(Calls & WhatsApp)</p>
          <div className="actions center-buttons">
            <a className="btn btn-outline btn-sm" href={RESTAURANT.phoneLink}>Call Now</a>
            <a className="btn btn-outline btn-sm" href={RESTAURANT.whatsappLink} target="_blank" rel="noreferrer">WhatsApp</a>
          </div>
        </div>
        <div className="info-card">
          <span className="offer-icon">✉️</span>
          <h3>Email</h3>
          <p className="break-word">{RESTAURANT.email}</p>
          <a className="btn btn-outline btn-sm" href={`mailto:${RESTAURANT.email}`}>Send Email</a>
        </div>
      </div>

      <Reveal>
        <div className="info-card hours-card">
          <h3>🕒 Opening Hours</h3>
          <p>{RESTAURANT.hoursWeekdays}</p>
          <p>{RESTAURANT.hoursWeekend}</p>
        </div>
      </Reveal>
      </div>
    </div>
  );
}

export default Contact;
