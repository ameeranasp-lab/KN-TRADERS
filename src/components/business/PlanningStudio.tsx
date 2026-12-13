import PlanReview from './PlanReview';
import React, { useId, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Box,
  Check,
  Copy,
  Layers3,
  Plus,
  RotateCcw,
  Ruler,
  X,
} from "lucide-react";
import { useSiteLanguage } from "../../lib/siteLanguage";
import { planningCopy } from "../../lib/planningCopy";
import {
  cargoVolume,
  convertArea,
  lotWeight,
  positiveNumber,
  type AreaUnit,
  type WeightUnit,
} from "../../lib/planningTools";

type Service = "scrap" | "logistics" | "property";
const services: Service[] = ["scrap", "logistics", "property"];
const icons = [Layers3, Box, Ruler];
const areaUnits: AreaUnit[] = ["sqft", "sqm", "cent", "acre"];
const shortAreaUnits = ["ft²", "m²", "cent", "acre"];
const emptyCargo = {
  length: "",
  width: "",
  height: "",
  count: "1",
  unit: "cm" as "cm" | "m",
};

/** Decorative studies respond to input, never depict inventory, land boundaries or vehicle fit. */
function PlanningVisual({
  service,
  lots,
  ratios,
}: {
  service: Service;
  lots: number;
  ratios: number[];
}) {
  const id = useId().replace(/:/g, "");
  const [l, w, h] = ratios;
  const x = 150 + 90 * l,
    y = 35 + 20 * w,
    depth = 45 + 65 * h;
  return (
    <svg
      viewBox="0 0 480 300"
      aria-hidden="true"
      focusable="false"
      className="planning-visual"
    >
      <defs>
        <pattern
          id={`${id}-grid`}
          width="24"
          height="24"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M24 0H0V24"
            fill="none"
            stroke="currentColor"
            strokeWidth=".5"
            opacity=".12"
          />
        </pattern>
        <linearGradient id={`${id}-surface`} x2="1" y2="1">
          <stop stopColor="#f2f6f5" />
          <stop offset="1" stopColor="#9ebbb0" />
        </linearGradient>
      </defs>
      <rect width="480" height="300" fill={`url(#${id}-grid)`} />
      <g className="planning-object">
        {service === "scrap" &&
          Array.from({ length: Math.max(1, lots) }, (_, i) => (
            <g key={i} transform={`translate(${(i % 2) * 55} ${-i * 17})`}>
              <path
                d="m100 200 170-95 110 63-170 95Z"
                fill={`url(#${id}-surface)`}
                stroke="currentColor"
              />
              <path
                d="m100 200 110 63v13l-110-63Z"
                fill="#4c7264"
                stroke="currentColor"
              />
              <path
                d="m210 263 170-95v13l-170 95Z"
                fill="#193c35"
                stroke="currentColor"
              />
              <path
                d="m128 200 145-81m-90 112 145-81"
                fill="none"
                stroke="currentColor"
                opacity=".3"
              />
            </g>
          ))}
        {service === "logistics" && (
          <g transform="translate(0 -15)">
            <path
              d={`M90 120 240 ${120 - y} ${90 + x} 120 240 ${120 + y}Z`}
              fill={`url(#${id}-surface)`}
              stroke="currentColor"
            />
            <path
              d={`M90 120 240 ${120 + y}v${depth}L90 ${120 + depth}Z`}
              fill="#73978c"
              stroke="currentColor"
            />
            <path
              d={`M240 ${120 + y} ${90 + x} 120v${depth}L240 ${120 + y + depth}Z`}
              fill="#244c42"
              stroke="currentColor"
            />
            <path
              d={`M165 ${120 - y / 2} ${165 + x / 2} ${120 + y / 2}v${depth}`}
              fill="none"
              stroke="#eef5ef"
              strokeWidth="12"
              opacity=".4"
            />
          </g>
        )}
        {service === "property" && (
          <g transform="translate(70 40)">
            <path
              d="M0 0h340v220H0Z"
              fill="#edf3ee"
              stroke="currentColor"
              strokeWidth="2"
            />
            <path
              d="M0 115h210V0M210 115h130M130 115v105"
              fill="none"
              stroke="currentColor"
              strokeWidth="5"
            />
            <path d="M6 6h198v103H6Z" fill={`url(#${id}-surface)`} />
            <path d="M216 121h118v93H216Z" fill="#9ebbb0" />
            <path
              d="M30 30h144v56H30Z"
              fill="none"
              stroke="currentColor"
              strokeDasharray="5 5"
            />
            <path
              d="M30 165h70m-35-25v50M250 40h50v40h-50Z"
              fill="none"
              stroke="currentColor"
              opacity=".45"
            />
            <path
              d="M-15 0h-12v220h12M0 239v12h340v-12"
              fill="none"
              stroke="currentColor"
              opacity=".5"
            />
          </g>
        )}
      </g>
    </svg>
  );
}

export default function PlanningStudio({ only }: { only?: Service }) {
  const id = useId();
  const { language } = useSiteLanguage();
  const c = planningCopy[language];
  const [choice, setChoice] = useState<Service>("scrap");
  const service = only ?? choice,
    index = services.indexOf(service);
  const [lots, setLots] = useState<
    { id: number; quantity: string; unit: WeightUnit }[]
  >([{ id: 0, quantity: "", unit: "kg" }]);
  const [nextLot, setNextLot] = useState(1);
  const [cargo, setCargo] = useState(emptyCargo);
  const [area, setArea] = useState("");
  const [areaUnit, setAreaUnit] = useState<AreaUnit>("sqft");
  const [notice, setNotice] = useState<"copied" | "failed" | "">("");
  const format = (value: number) =>
    value > 0 && value < 0.000001
      ? "< 0.000001"
      : new Intl.NumberFormat(language === "en" ? "en-IN" : `${language}-IN`, {
          maximumFractionDigits: 6,
        }).format(value);
  const weight = lotWeight(lots),
    volume = cargoVolume(
      cargo.length,
      cargo.width,
      cargo.height,
      cargo.count,
      cargo.unit,
    ),
    areas = convertArea(area, areaUnit);
  const valid =
    service === "scrap"
      ? weight !== null
      : service === "logistics"
        ? volume !== null
        : areas !== null;
  const started =
    service === "scrap"
      ? lots.some((lot) => lot.quantity !== "")
      : service === "logistics"
        ? [cargo.length, cargo.width, cargo.height].some(Boolean) ||
          cargo.count !== "1"
        : area !== "";
  const summary =
    service === "scrap" && weight !== null
      ? `${c.result[0]}: ${format(weight)} kg / ${format(weight / 1000)} t\n${lots.map((lot, i) => `${c.lot} ${i + 1}: ${lot.quantity} ${lot.unit}`).join("\n")}`
      : service === "logistics" && volume
        ? `${cargo.length} × ${cargo.width} × ${cargo.height} ${cargo.unit} × ${cargo.count}\n${c.result[1]}: ${format(volume.total)} m³\n${c.perPackage}: ${format(volume.each)} m³`
        : service === "property" && areas
          ? `${c.area}: ${area} ${shortAreaUnits[areaUnits.indexOf(areaUnit)]}\n${areaUnits.map((unit, i) => `${c.areaUnits[i]}: ${format(areas[unit])}`).join("\n")}`
          : "";
  const plan = [
    "KN TRADERS",
    c.services[index],
    summary,
    c.hints[index],
    c.noBooking,
  ].join("\n\n");
  const href =
    service === "scrap"
      ? "/booking"
      : `/enquiry?service=${service === "logistics" ? "LOGISTICS" : "PROPERTY"}`;
  const state =
    service === "scrap"
      ? { quoteNotes: plan }
      : { preparedDetails: { requirement: plan } };
  const maxDimension = Math.max(
    Number(cargo.length) || 1,
    Number(cargo.width) || 1,
    Number(cargo.height) || 1,
  );
  const ratios = [cargo.length, cargo.width, cargo.height].map((value) =>
    Math.max(0.2, Math.min(1, (Number(value) || 1) / maxDimension)),
  );
  function reset() {
    if (service === "scrap")
      setLots([{ id: nextLot, quantity: "", unit: "kg" }]);
    else if (service === "logistics") setCargo(emptyCargo);
    else {
      setArea("");
      setAreaUnit("sqft");
    }
    setNextLot((value) => value + 1);
    setNotice("");
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(plan);
      setNotice("copied");
    } catch {
      setNotice("failed");
    }
  }
  const input = (
    label: string,
    value: string,
    onChange: (value: string) => void,
    suffix: string,
    whole = false,
  ) => {
    const maximum =
      service === "logistics"
        ? whole
          ? 10000
          : cargo.unit === "cm"
            ? 10000
            : 100
        : 1_000_000;
    const number = positiveNumber(value, maximum);
    const invalid =
      started && (number === null || (whole && !Number.isInteger(number)));
    return (
      <div className="planning-field">
        <label htmlFor={`${id}-${suffix}`}>{label}</label>
        <input
          value={value}
          id={`${id}-${suffix}`}
          type="text"
          inputMode={whole ? "numeric" : "decimal"}
          maxLength={24}
          autoComplete="off"
          onChange={(event) => {
            onChange(event.target.value);
            setNotice("");
          }}
          aria-invalid={invalid || undefined}
          aria-describedby={started && !valid ? `${id}-error` : undefined}
        />
      </div>
    );
  };
  return (
    <section
      id="planning-studio"
      className="planning-studio"
      aria-labelledby={`${id}-title`}
      data-service={service}
    >
      <div className="container mx-auto px-5 md:px-8">
        <div className="planning-heading">
          <div>
            <p className="business-eyebrow">{c.eyebrow}</p>
            <h2 id={`${id}-title`}>{only ? c.titles[index] : c.title}</h2>
            <p>{c.intro}</p>
          </div>
          <span className="planning-signature" aria-hidden="true">
            KN / 0{index + 1}
          </span>
        </div>
        {!only && (
          <div role="group" aria-label={c.choose} className="planning-services">
            {services.map((key, i) => {
              const Icon = icons[i];
              return (
                <button
                  type="button"
                  key={key}
                  aria-pressed={service === key}
                  onClick={() => {
                    setChoice(key);
                    setNotice("");
                  }}
                >
                  <Icon size={19} aria-hidden />
                  <span>{c.services[i]}</span>
                  <ArrowUpRight size={16} aria-hidden />
                </button>
              );
            })}
          </div>
        )}
        <div className="planning-workspace">
          <div className="planning-editor">
            {!only && <h3>{c.titles[index]}</h3>}
            <p className="planning-description">{c.descriptions[index]}</p>
            <div className="planning-inputs">
              {service === "scrap" && (
                <>
                  <div className="planning-lots">
                    {lots.map((lot, i) => (
                      <div key={lot.id} className="planning-lot">
                        <span className="planning-lot-number">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        {input(
                          `${c.lot} ${i + 1} · ${c.weight}`,
                          lot.quantity,
                          (value) =>
                            setLots((current) =>
                              current.map((row) =>
                                row.id === lot.id
                                  ? { ...row, quantity: value }
                                  : row,
                              ),
                            ),
                          `lot-${lot.id}`,
                        )}
                        <div className="planning-field">
                          <label htmlFor={`${id}-lot-unit-${lot.id}`}>
                            {c.unit}
                          </label>
                          <select
                            id={`${id}-lot-unit-${lot.id}`}
                            value={lot.unit}
                            onChange={(event) => {
                              setLots((current) =>
                                current.map((row) =>
                                  row.id === lot.id
                                    ? {
                                        ...row,
                                        unit: event.target.value as WeightUnit,
                                      }
                                    : row,
                                ),
                              );
                              setNotice("");
                            }}
                          >
                            <option value="kg">{c.kg}</option>
                            <option value="tonne">{c.tonne}</option>
                          </select>
                        </div>
                        <button
                          type="button"
                          className="planning-icon-button"
                          disabled={lots.length === 1}
                          aria-label={`${c.remove} ${i + 1}`}
                          onClick={() => {
                            setLots((current) =>
                              current.filter((row) => row.id !== lot.id),
                            );
                            setNotice("");
                          }}
                        >
                          <X size={17} aria-hidden />
                        </button>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="planning-text-button"
                    disabled={lots.length >= 6}
                    onClick={() => {
                      setLots((current) => [
                        ...current,
                        { id: nextLot, quantity: "", unit: "kg" },
                      ]);
                      setNextLot((value) => value + 1);
                      setNotice("");
                    }}
                  >
                    <Plus size={16} aria-hidden />
                    {c.add}
                    <span>{lots.length}/6</span>
                  </button>
                </>
              )}
              {service === "logistics" && (
                <>
                  <div className="planning-dimensions">
                    {(["length", "width", "height"] as const).map((key) => (
                      <React.Fragment key={key}>
                        {input(
                          c[key],
                          cargo[key],
                          (value) =>
                            setCargo((current) => ({
                              ...current,
                              [key]: value,
                            })),
                          key,
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                  <div className="planning-pair">
                    {input(
                      c.count,
                      cargo.count,
                      (value) =>
                        setCargo((current) => ({ ...current, count: value })),
                      "count",
                      true,
                    )}
                    <div className="planning-field">
                      <label htmlFor={`${id}-cargo-unit`}>{c.dimensions}</label>
                      <select
                        id={`${id}-cargo-unit`}
                        value={cargo.unit}
                        onChange={(event) => {
                          setCargo((current) => ({
                            ...current,
                            unit: event.target.value as "cm" | "m",
                          }));
                          setNotice("");
                        }}
                      >
                        <option value="cm">{c.cm}</option>
                        <option value="m">{c.m}</option>
                      </select>
                    </div>
                  </div>
                </>
              )}
              {service === "property" && (
                <div className="planning-pair">
                  {input(c.area, area, setArea, "area")}
                  <div className="planning-field">
                    <label htmlFor={`${id}-area-unit`}>{c.areaUnit}</label>
                    <select
                      id={`${id}-area-unit`}
                      value={areaUnit}
                      onChange={(event) => {
                        setAreaUnit(event.target.value as AreaUnit);
                        setNotice("");
                      }}
                    >
                      {areaUnits.map((unit, i) => (
                        <option key={unit} value={unit}>
                          {c.areaUnits[i]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </div>
            {started && !valid && (
              <p className="planning-error" id={`${id}-error`}>
                {c.invalid}
              </p>
            )}
            <p className="planning-hint">{c.hints[index]}</p>
            <button
              type="button"
              className="planning-text-button"
              onClick={reset}
            >
              <RotateCcw size={14} aria-hidden />
              {c.reset}
            </button>
          </div>
          <div className="planning-result-panel">
            <PlanningVisual
              service={service}
              lots={lots.length}
              ratios={ratios}
            />
            <p className="planning-illustration-note">{c.illustration}</p>
            <div className="planning-result">
              <p className="planning-result-label">{c.result[index]}</p>
              <output
                aria-label={c.result[index]}
                aria-live="polite"
                aria-atomic="true"
                className="planning-total"
              >
                {!valid
                  ? "—"
                  : service === "scrap"
                    ? `${format(weight!)} kg`
                    : service === "logistics"
                      ? `${format(volume!.total)} m³`
                      : `${format(areas!.sqm)} m²`}
              </output>
              {!valid && <p className="planning-empty">{c.enter}</p>}
              {valid && (
                <div className="planning-breakdown">
                  <p className="planning-result-label">{c.details}</p>
                  <p className="planning-notes">{summary}</p>
                </div>
              )}
            </div>
          </div>
        </div>
        <PlanReview service={service} value={service==='scrap'?weight:service==='logistics'?volume?.total??null:areas?.sqm??null}
          unit={['kg','m³','m²'][index]} format={format} summary={summary} plan={plan}
          weights={service==='scrap'&&valid?lots.map(lot=>lotWeight([lot])!):[]}/>
        <div className="planning-bottom">
          <div>
            <p>{c.next}</p>
            <p className="planning-notice" role="status">
              {notice === "copied"
                ? c.copied
                : notice === "failed"
                  ? c.copyFailed
                  : ""}
            </p>
          </div>
          <div className="planning-actions">
            <button
              type="button"
              className="planning-copy"
              disabled={!valid}
              onClick={() => void copy()}
            >
              {notice === "copied" ? (
                <Check size={17} aria-hidden />
              ) : (
                <Copy size={17} aria-hidden />
              )}
              {c.copy}
            </button>
            {valid ? (
              <Link className="planning-continue" to={href} state={state}>
                {c.continue}
                <ArrowUpRight size={17} aria-hidden />
              </Link>
            ) : (
              <button
                type="button"
                className="planning-continue"
                disabled
                title={c.empty}
              >
                {c.continue}
                <ArrowUpRight size={17} aria-hidden />
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
