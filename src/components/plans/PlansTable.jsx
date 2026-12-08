import { Link } from "react-router";
import AppButton from "../ui/AppButton.jsx";
import useAdmin from "../../hooks/useAdmin.js";
import AdviceBadge from "./AdviceBadge.jsx";

// Таблиця планів. Рядки вже містять peakName; видалення передається власнику.
// Редагування й видалення доступні лише в режимі адміністратора.
function PlansTable({ rows, onDelete, disabled }) {
  const { isAdmin } = useAdmin();
  return (
    <div className="table-scroll">
      <table className="plans-table">
        <caption>Збережені походи</caption>
        <thead>
          <tr>
            <th scope="col">Вершина</th>
            <th scope="col">Дата</th>
            <th scope="col">Днів</th>
            <th scope="col">Порада</th>
            <th scope="col">Дії</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>{row.peakName}</td>
              <td>{row.date}</td>
              <td>{row.durationDays}</td>
              <td>
                <AdviceBadge needsAdvice={row.needsAdvice} />
              </td>
              <td>
                <div className="row-actions">
                  <Link to={encodeURIComponent(row.id)}>
                    Переглянути{" "}
                    <span className="visually-hidden">
                      {row.peakName}, {row.date}
                    </span>
                  </Link>
                  {isAdmin && (
                    <>
                      <Link to={`${encodeURIComponent(row.id)}/edit`}>
                        Редагувати{" "}
                        <span className="visually-hidden">
                          {row.peakName}, {row.date}
                        </span>
                      </Link>
                      <AppButton
                        variant="danger"
                        disabled={disabled}
                        onClick={() => onDelete(row)}
                      >
                        Видалити{" "}
                        <span className="visually-hidden">
                          {row.peakName}, {row.date}
                        </span>
                      </AppButton>
                    </>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default PlansTable;
