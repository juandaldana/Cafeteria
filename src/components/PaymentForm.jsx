import { useState } from "react";
import PropTypes from "prop-types";

function luhnCheck(num) {
  const arr = num.replace(/\s+/g, "").split("").reverse().map(Number);
  const sum = arr.reduce(
    (acc, d, i) => acc + (i % 2 ? ((d *= 2) > 9 ? d - 9 : d) : d),
    0
  );
  return sum % 10 === 0;
}

export default function PaymentForm({
  orderId,
  amountCents,
  currency,
  onPaid,
  onRejected,
  onCancel,
}) {
  const [name, setName] = useState("");
  const [pan, setPan] = useState("");
  const [exp, setExp] = useState(""); // MM/YY
  const [cvv, setCvv] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState(null);

  const maskPan = (v) =>
    v
      .replace(/\D/g, "")
      .slice(0, 19)
      .replace(/(.{4})/g, "$1 ")
      .trim();

  const validExp = (v) => {
    if (!/^\d{2}\/\d{2}$/.test(v)) return false;
    const [mm, yy] = v.split("/").map(Number);
    if (mm < 1 || mm > 12) return false;
    const now = new Date();
    const y = now.getFullYear() % 100;
    const m = now.getMonth() + 1;
    return yy > y || (yy === y && mm >= m);
  };

  const valid = () => {
    const panDigits = pan.replace(/\s+/g, "");
    return (
      name.trim().length >= 3 &&
      /^\d{13,19}$/.test(panDigits) &&
      luhnCheck(panDigits) &&
      validExp(exp) &&
      /^\d{3,4}$/.test(cvv)
    );
  };

  const handlePay = async (e) => {
    e.preventDefault();
    if (!valid()) {
      setErrors("Revisa los datos de la tarjeta antes de continuar.");
      return;
    }

    setErrors(null);
    setLoading(true);

    try {
      const apiBase = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

      const resp = await fetch(`${apiBase}/api/payments/authorize`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          pedido_id: orderId ?? null,
          monto_cents: amountCents,
          moneda: currency,
          tarjeta: {
            nombre_titular: name.trim(),
            pan: pan.replace(/\s+/g, ""),
            fecha_expiracion: exp,
            ccv: cvv,
          },
        }),
      });

      const data = await resp.json();
      console.log("Respuesta pago:", resp.status, data);

      if (!resp.ok || data.status !== "approved") {
        const msg = data.message ?? "Pago rechazado: fondos insuficientes";
        setErrors(msg);
        onRejected?.(msg);
        return;
      }

      onPaid?.({
        orderId: orderId ?? null,
        authCode: data.auth_code,
        totalCents: amountCents,
      });

      alert(`Pago aprobado. Código de autorización: ${data.auth_code}`);
    } catch (e) {
      console.error("Error en fetch:", e);
      const msg = "Error de red o servidor. Intenta nuevamente.";
      setErrors(msg);
      onRejected?.(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="payment-page">
      <div className="payment-card">
        <h2>Pago con tarjeta</h2>

        <p style={{ marginBottom: "1rem" }}>
          Monto a pagar:{" "}
          <strong>
            {(amountCents / 100).toFixed(2)} {currency}
          </strong>
          {orderId && (
            <>
              {" "}
              · Pedido <strong>#{orderId}</strong>
            </>
          )}
        </p>

        <form onSubmit={handlePay} className="payment-form">
          <div className="pay-field">
            <label htmlFor="card-name">Nombre del tarjetahabiente</label>
            <input
              id="card-name"
              autoComplete="cc-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="pay-field">
            <label htmlFor="card-number">Número de tarjeta</label>
            <input
              id="card-number"
              inputMode="numeric"
              autoComplete="cc-number"
              value={pan}
              onChange={(e) => setPan(maskPan(e.target.value))}
              placeholder="#### #### #### ####"
              aria-invalid={!!pan && !luhnCheck(pan.replace(/\s+/g, ""))}
            />
          </div>

          <div className="pay-row">
            <div className="pay-field">
              <label htmlFor="card-exp">Vencimiento (MM/YY)</label>
              <input
                id="card-exp"
                inputMode="numeric"
                autoComplete="cc-exp"
                value={exp}
                onChange={(e) => setExp(e.target.value.slice(0, 5))}
                placeholder="MM/YY"
                aria-invalid={!!exp && !validExp(exp)}
              />
            </div>

            <div className="pay-field">
              <label htmlFor="card-cvv">CVV</label>
              <input
                id="card-cvv"
                type="password"
                inputMode="numeric"
                autoComplete="cc-csc"
                value={cvv}
                onChange={(e) =>
                  setCvv(e.target.value.replace(/\D/g, "").slice(0, 4))
                }
                placeholder="***"
              />
            </div>
          </div>

          {errors && (
            <p className="payment-error" role="alert">
              {errors}
            </p>
          )}

          <div className="pay-actions">
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                disabled={loading}
              >
                Cancelar
              </button>
            )}
            <button type="submit" disabled={!valid() || loading}>
              {loading
                ? "Procesando..."
                : `Pagar ${(amountCents / 100).toFixed(2)} ${currency}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

PaymentForm.propTypes = {
  orderId: PropTypes.number,
  amountCents: PropTypes.number.isRequired,
  currency: PropTypes.oneOf(["GTQ", "USD"]).isRequired,
  onPaid: PropTypes.func,
  onRejected: PropTypes.func,
  onCancel: PropTypes.func,
};
