"use client";
import { Alumno } from "@/lib/data";

export default function ConfirmLiberar({ alumno, onCancel, onOk }: { alumno: Alumno; onCancel: () => void; onOk: () => void }) {
  return (
    <>
      <div className="overlay top" onClick={onCancel} />
      <div className="modal" role="alertdialog" aria-modal="true">
        <span className="pill ocean">Liberar informe</span>
        <h3>¿Estás seguro?</h3>
        <p>Vas a liberar el informe de <b style={{ color: "var(--navy)" }}>{alumno.nombre} {alumno.apellido}</b>. Le va a llegar una notificación y va a poder verlo en su cuenta de Timon. Esta acción no se puede deshacer.</p>
        <div className="row">
          <button className="btn lg" onClick={onCancel}>Cancelar</button>
          <button className="btn primary lg" onClick={onOk} autoFocus>Sí, liberar</button>
        </div>
      </div>
    </>
  );
}
