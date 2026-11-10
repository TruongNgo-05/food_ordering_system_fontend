import { Row, Col, Card, Statistic } from "antd";

const StatsCards = ({ items, loading = false }) => {
  const span = 24 / items.length;

  return (
    <Row gutter={16} style={{ marginBottom: 20 }}>
      {items.map((item, index) => (
        <Col span={span} key={index}>
          <Card
            onClick={item.onClick}
            style={item.onClick ? { cursor: "pointer" } : undefined}
          >
            <Statistic
              title={item.title}
              value={item.value}
              suffix={item.suffix}
              loading={loading}
            />
          </Card>
        </Col>
      ))}
    </Row>
  );
};

export default StatsCards;
