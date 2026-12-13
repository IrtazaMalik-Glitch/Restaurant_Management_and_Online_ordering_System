// pages/About.jsx
import { Link } from "react-router-dom";
import PageHeader from "../components/PageHeader";
import Reveal from "../components/Reveal";
import { RESTAURANT } from "../utils/restaurantInfo";

const values = [
  { icon: "🥗", title: "Fresh Ingredients", text: "We buy fresh vegetables and meat every morning." },
  { icon: "👨‍🍳", title: "Expert Chefs", text: "Our experienced chefs cook every dish with care." },
  { icon: "⚡", title: "Fast Delivery", text: "Hot food delivered to your door in about 30–45 minutes." },
];

const stats = [
  { number: "10+", label: "Years serving" },
  { number: "20+", label: "Menu items" },
  { number: "5k+", label: "Happy customers" },
  { number: "30 min", label: "Avg. delivery" },
];

function About() {
  return (
    <div>
      <PageHeader label="Who we are" title="About Us" subtitle={`The story behind ${RESTAURANT.name}.`} />
      <div className="container page">
        <div className="intro">
          <Reveal className="intro-image">
            <img src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80&auto=format&fit=crop" alt="Our restaurant" />
            <div className="intro-badge"><strong>2015</strong>Since</div>
          </Reveal>
          <Reveal delay={120}>
            <span className="section-label" style={{ textAlign: "left" }}>Our story</span>
            <h2 className="section-title left">Made with love, served with care</h2>
            <p>
              {RESTAURANT.name} started in 2015 as a small family kitchen with one dream: to serve
              fresh, tasty food at fair prices. Today we serve thousands of happy customers
              every month, both in our restaurant and through online delivery.
            </p>
            <p>
              Our chefs prepare every order fresh. From juicy burgers and cheesy pizzas to
              traditional BBQ and biryani, we make sure every bite is full of flavour.
            </p>
            <Link to="/menu" className="btn btn-primary">Explore Our Menu</Link>
          </Reveal>
        </div>

        <div className="about-stats">
          {stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 80}>
              <div>
                <strong className="gradient-text">{s.number}</strong>
                <span className="hint">{s.label}</span>
              </div>
            </Reveal>
          ))}
        </div>

        <div className="offer-grid about-values">
          {values.map((v, i) => (
            <Reveal key={v.title} delay={i * 100}>
              <div className="info-card">
                <span className="offer-icon">{v.icon}</span>
                <h3>{v.title}</h3>
                <p>{v.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </div>
  );
}

export default About;
