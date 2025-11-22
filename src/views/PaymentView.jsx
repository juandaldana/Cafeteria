import { useLocation, useNavigate } from "react-router-dom";
import PaymentForm from "../components/PaymentForm";

export default function PaymentView() {
  const location = useLocation();
  const navigate = useNavigate();

  const { orderId, amountCents, currency } = location.state || {};

  if (!amountCents || !currency) {
    return (
      <div className="payment-page">
        <div className="payment-card">
          <h2>Error</h2>
          <p>No se encontró información del pago.</p>
          <button onClick={() => navigate(-1)}>Volver</button>
        </div>
      </div>
    );
  }

  return (
    <PaymentForm
      orderId={orderId}
      amountCents={amountCents}
      currency={currency}
      onPaid={() => navigate("/")}          // después del pago te regresa al inicio
      onRejected={(msg) => console.log("Rechazado:", msg)}
      onCancel={() => navigate(-1)}         // botón cancelar vuelve a la vista anterior
    />
  );
}
