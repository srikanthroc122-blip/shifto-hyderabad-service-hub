import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Sparkles, ChefHat, WashingMachine, Wrench, Hammer } from "lucide-react";
import { services, formatPrice } from "@/data/services";
const icons = {
  cleaning: Sparkles,
  cooking: ChefHat,
  laundry: WashingMachine,
  plumbing: Wrench,
  carpentry: Hammer,
};
export function ServiceCard({ service }: { service: (typeof services)[number] }) {
  const Icon = icons[service.id as keyof typeof icons] ?? Sparkles;
  return (
    <Link to="/services/$serviceId" params={{ serviceId: service.id }} className="service-card">
      <div className="service-photo">
        <img src={service.image} alt={service.name} loading="lazy" />
        {service.tag && <span className="photo-tag">{service.tag}</span>}
      </div>
      <div className="service-card-body">
        <span className="service-icon">
          <Icon size={19} />
        </span>
        <h3>{service.name}</h3>
        <p>{service.short}</p>
        <div className="service-card-bottom">
          <span>
            From <strong>{formatPrice(service.price)}</strong>
          </span>
          <span className="card-arrow">
            <ArrowUpRight size={18} />
          </span>
        </div>
      </div>
    </Link>
  );
}
