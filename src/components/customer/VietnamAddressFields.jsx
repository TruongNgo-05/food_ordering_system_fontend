import { useEffect, useRef, useState } from "react";
import { Button, Radio, Select, Spin } from "antd";

const cache = new Map();
async function loadAddressOptions(path) {
  const url = `https://provinces.open-api.vn/api/${path}`;
  if (!cache.has(url))
    cache.set(
      url,
      fetch(url)
        .then((response) => {
          if (!response.ok) throw new Error("Không tải được danh sách địa chỉ");
          return response.json();
        })
        .catch((error) => {
          cache.delete(url);
          throw error;
        }),
    );
  return cache.get(url);
}
const normalize = (value) =>
  String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .toLowerCase()
    .replace(/^(thanh pho|tinh|quan|huyen|thi xa|phuong|xa|thi tran)\s+/, "")
    .trim();
const matches = (items, name) =>
  items.find((item) => normalize(item.name) === normalize(name));

export default function VietnamAddressFields({
  value = "",
  onChange,
  disabled = false,
}) {
  const [original] = useState(value);
  const legacy = /(quận|huyện|thị xã)\s/iu.test(value);
  const [parts] = useState(() =>
    value
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean),
  );
  const [version, setVersion] = useState(legacy ? "v1" : "v2");
  const [provinces, setProvinces] = useState([]),
    [districts, setDistricts] = useState([]),
    [wards, setWards] = useState([]);
  const [province, setProvince] = useState(null),
    [district, setDistrict] = useState(null),
    [ward, setWard] = useState(null);
  const [detail, setDetail] = useState(
    value
      ? parts.slice(0, Math.max(1, parts.length - (legacy ? 3 : 2))).join(", ")
      : "",
  );
  const [loading, setLoading] = useState(false),
    [error, setError] = useState(""),
    [retry, setRetry] = useState(0);
  const touched = useRef(false);
  useEffect(() => {
    let live = true;
    const load = async () => {
      setLoading(true);
      setError("");
      await loadAddressOptions(`${version}/p/`)
        .then((list) => {
          if (!live) return;
          setProvinces(list);
          if (!touched.current) {
            const found = matches(list, parts.at(-1));
            if (found) setProvince(found.code);
          }
        })
        .catch(() => {
          if (live)
            setError(
              "Không tải được tỉnh/thành phố. Kiểm tra kết nối rồi thử lại.",
            );
        })
        .finally(() => {
          if (live) setLoading(false);
        });
    };
    void load();
    return () => {
      live = false;
    };
  }, [version, retry, parts]);
  useEffect(() => {
    if (!province) return;
    let live = true;
    const load = async () => {
      setLoading(true);
      setError("");
      await loadAddressOptions(`${version}/p/${province}?depth=2`)
        .then((data) => {
          if (!live) return;
          if (version === "v1") {
            const list = data.districts || [];
            setDistricts(list);
            if (!touched.current) {
              const found = matches(list, parts.at(-2));
              if (found) setDistrict(found.code);
            }
          } else {
            const list = data.wards || [];
            setWards(list);
            if (!touched.current) {
              const found = matches(list, parts.at(-2));
              if (found) setWard(found.code);
            }
          }
        })
        .catch(() => {
          if (live) setError("Không tải được khu vực. Bấm thử lại để tải lại.");
        })
        .finally(() => {
          if (live) setLoading(false);
        });
    };
    void load();
    return () => {
      live = false;
    };
  }, [province, version, retry, parts]);
  useEffect(() => {
    if (version !== "v1" || !district) return;
    let live = true;
    const load = async () => {
      setLoading(true);
      setError("");
      await loadAddressOptions(`v1/d/${district}?depth=2`)
        .then((data) => {
          if (!live) return;
          const list = data.wards || [];
          setWards(list);
          if (!touched.current) {
            const found = matches(list, parts.at(-3));
            if (found) setWard(found.code);
          }
        })
        .catch(() => {
          if (live)
            setError("Không tải được phường/xã. Bấm thử lại để tải lại.");
        })
        .finally(() => {
          if (live) setLoading(false);
        });
    };
    void load();
    return () => {
      live = false;
    };
  }, [district, version, retry, parts]);
  useEffect(() => {
    if (!touched.current) return;
    const p = provinces.find((item) => item.code === province),
      d = districts.find((item) => item.code === district),
      w = wards.find((item) => item.code === ward);
    onChange(
      p && w && detail.trim() && (version !== "v1" || d)
        ? [detail.trim(), w.name, version === "v1" ? d.name : null, p.name]
            .filter(Boolean)
            .join(", ")
        : "",
    );
  }, [
    province,
    district,
    ward,
    detail,
    version,
    provinces,
    districts,
    wards,
    onChange,
  ]);
  const options = (items) =>
    items.map((item) => ({ value: item.code, label: item.name }));
  return (
    <div className="vietnam-address-fields">
      <Radio.Group
        value={version}
        disabled={disabled}
        onChange={(event) => {
          touched.current = true;
          setVersion(event.target.value);
          setProvince(null);
          setDistrict(null);
          setWard(null);
          setProvinces([]);
          setDistricts([]);
          setWards([]);
          onChange("");
        }}
        options={[
          { value: "v2", label: "Địa chỉ hiện tại" },
          { value: "v1", label: "Địa chỉ cũ (có quận/huyện)" },
        ]}
      />
      {original && (
        <p className="address-original">Địa chỉ đã lưu: {original}</p>
      )}
      {error && (
        <div className="address-error" role="alert">
          {error}{" "}
          <Button size="small" onClick={() => setRetry((n) => n + 1)}>
            Thử lại
          </Button>
        </div>
      )}
      <Spin spinning={loading}>
        <div className="address-region-grid">
          <label>
            Tỉnh / Thành phố
            <Select
              aria-label="Tỉnh / Thành phố"
              showSearch
              optionFilterProp="label"
              placeholder="Chọn tỉnh/thành phố"
              value={province}
              options={options(provinces)}
              disabled={disabled}
              onChange={(code) => {
                touched.current = true;
                setProvince(code);
                setDistrict(null);
                setWard(null);
                setDistricts([]);
                setWards([]);
              }}
            />
          </label>
          {version === "v1" && (
            <label>
              Quận / Huyện
              <Select
                aria-label="Quận / Huyện"
                showSearch
                optionFilterProp="label"
                placeholder="Chọn quận/huyện"
                value={district}
                options={options(districts)}
                disabled={disabled || !province}
                onChange={(code) => {
                  touched.current = true;
                  setDistrict(code);
                  setWard(null);
                  setWards([]);
                }}
              />
            </label>
          )}
          <label>
            Phường / Xã
            <Select
              aria-label="Phường / Xã"
              showSearch
              optionFilterProp="label"
              placeholder="Chọn phường/xã"
              value={ward}
              options={options(wards)}
              disabled={
                disabled || !province || (version === "v1" && !district)
              }
              onChange={(code) => {
                touched.current = true;
                setWard(code);
              }}
            />
          </label>
        </div>
        <label>
          Địa chỉ chi tiết
          <input
            aria-label="Địa chỉ chi tiết"
            autoComplete="street-address"
            value={detail}
            disabled={disabled}
            maxLength={350}
            placeholder="Số nhà, tên đường, tòa nhà..."
            onChange={(event) => {
              touched.current = true;
              setDetail(event.target.value);
            }}
          />
        </label>
      </Spin>
      {!!value && (
        <div className="address-composed">
          <strong>Giao đến:</strong> {value}
        </div>
      )}
    </div>
  );
}
