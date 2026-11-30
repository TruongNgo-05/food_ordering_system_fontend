import { AppstoreOutlined } from "@ant-design/icons";

export default function CustomerMenuHeading({
  timeGreeting,
  greetingName,
  count,
  id,
  className = "",
  titleExtra = null,
}) {
  return (
    <div
      id={id}
      className={`customer-home-header-wrap ${className}`.trim()}
    >
      <div className="jler-menu-heading">
        <div className="jler-menu-heading-icon" aria-hidden="true">
          <AppstoreOutlined />
        </div>
        <div>
          <div className="jler-menu-title-row">
            <h1>Thực đơn</h1>
            {titleExtra}
          </div>
          <p>
            {timeGreeting}, {greetingName}. Hôm nay bạn muốn thưởng thức món gì?
          </p>
        </div>
      </div>
      {count != null && (
        <span className="jler-menu-count" aria-live="polite">
          {count} món
        </span>
      )}
    </div>
  );
}
