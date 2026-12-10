"use client";

import { useState } from "react";
import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Progress,
  SearchField,
  SegmentedControl,
  Slider,
  Switch,
  Tabs,
  TabsList,
  TabsTrigger,
} from "glacia";

function ButtonThumb() {
  const [choice, setChoice] = useState<"continue" | "cancel" | null>(null);
  return (
    <div className="thumb-control-stack">
      <div style={{ display: "flex", gap: 8 }}>
        <Button
          variant="filled"
          size="sm"
          aria-pressed={choice === "continue"}
          onClick={() => setChoice("continue")}
        >
          Continue
        </Button>
        <Button
          variant="glass"
          size="sm"
          aria-pressed={choice === "cancel"}
          onClick={() => setChoice("cancel")}
        >
          Cancel
        </Button>
      </div>
      <span className="thumb-control-status" role="status">
        {choice === "continue" ? "Continuing" : choice === "cancel" ? "Cancelled" : "Choose an action"}
      </span>
    </div>
  );
}

function SwitchThumb() {
  const [checked, setChecked] = useState(true);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <Switch
        checked={checked}
        onCheckedChange={setChecked}
        aria-label="Rim light"
      />
      <span style={{ fontSize: 12, color: "var(--gl-muted)" }}>
        {`Rim light ${checked ? "on" : "off"}`}
      </span>
    </div>
  );
}

function SliderThumb() {
  const [value, setValue] = useState(65);
  return (
    <div className="thumb-control-stack" style={{ width: 210 }}>
      <Slider
        value={value}
        onValueChange={setValue}
        aria-label="Value"
      />
      <span className="thumb-control-status" role="status">{value}%</span>
    </div>
  );
}

function SearchThumb() {
  const [value, setValue] = useState("");
  return (
    <div style={{ width: 240 }}>
      <SearchField
        placeholder="Search"
        value={value}
        onValueChange={setValue}
      />
    </div>
  );
}

function TabsThumb() {
  const [value, setValue] = useState("overview");
  const copy: Record<string, string> = {
    overview: "Overview selected",
    features: "Features selected",
    specs: "Specs selected",
  };
  return (
    <div className="thumb-control-stack">
      <Tabs value={value} onValueChange={setValue}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="features">Features</TabsTrigger>
          <TabsTrigger value="specs">Specs</TabsTrigger>
        </TabsList>
      </Tabs>
      <span className="thumb-control-status" role="status">{copy[value]}</span>
    </div>
  );
}

function ProgressThumb() {
  const [value, setValue] = useState(72);
  const change = (delta: number) =>
    setValue((current) => Math.min(100, Math.max(0, current + delta)));
  return (
    <div className="thumb-control-stack" style={{ width: 220 }}>
      <Progress value={value} aria-label="Progress" />
      <div className="thumb-progress-controls">
        <Button variant="glass" size="sm" onClick={() => change(-10)} aria-label="Decrease progress">
          −
        </Button>
        <span className="thumb-control-status" role="status">{value}%</span>
        <Button variant="glass" size="sm" onClick={() => change(10)} aria-label="Increase progress">
          +
        </Button>
      </div>
    </div>
  );
}

function BadgeThumb() {
  const badges = ["New", "Beta", "v0.6.1"];
  const [selected, setSelected] = useState("New");
  return (
    <div className="thumb-control-stack">
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center" }}>
        {badges.map((badge, index) => (
          <button
            key={badge}
            type="button"
            className="thumb-badge-button"
            aria-pressed={selected === badge}
            onClick={() => setSelected(badge)}
          >
            <Badge variant={index === 1 ? "secondary" : index === 2 ? "outline" : "default"}>
              {badge}
            </Badge>
          </button>
        ))}
      </div>
      <span className="thumb-control-status" role="status">{`${selected} selected`}</span>
    </div>
  );
}

function AvatarThumb() {
  const people = [
    { initials: "ST", name: "Sarah Taylor" },
    { initials: "GL", name: "Glacia Labs" },
    { initials: "JD", name: "Jordan Diaz" },
  ];
  const [selected, setSelected] = useState(people[0].name);
  return (
    <div className="thumb-control-stack">
      <div style={{ display: "flex" }}>
        {people.map((person, index) => (
          <button
            key={person.initials}
            type="button"
            className="thumb-avatar-button"
            style={{ marginLeft: index ? -8 : 0 }}
            aria-label={person.name}
            aria-pressed={selected === person.name}
            onClick={() => setSelected(person.name)}
          >
            <Avatar>
              <AvatarFallback>{person.initials}</AvatarFallback>
            </Avatar>
          </button>
        ))}
      </div>
      <span className="thumb-control-status" role="status">{selected}</span>
    </div>
  );
}

function SegmentedThumb() {
  const [value, setValue] = useState("day");
  return (
    <div className="thumb-control-stack">
      <SegmentedControl
        value={value}
        onValueChange={setValue}
        items={[
          { value: "day", label: "Day" },
          { value: "week", label: "Week" },
          { value: "month", label: "Month" },
        ]}
      />
      <span className="thumb-control-status" role="status">
        {`${value[0].toUpperCase() + value.slice(1)} selected`}
      </span>
    </div>
  );
}

export function ComponentThumb({ slug, name }: { slug: string; name?: string }) {
  switch (slug) {
    case "button":
      return <ButtonThumb />;
    case "segmented-control":
      return <SegmentedThumb />;
    case "switch":
      return <SwitchThumb />;
    case "slider":
      return <SliderThumb />;
    case "search-field":
      return <SearchThumb />;
    case "tabs":
      return <TabsThumb />;
    case "progress":
      return <ProgressThumb />;
    case "badge":
      return <BadgeThumb />;
    case "avatar":
      return <AvatarThumb />;
    default:
      return (
        <div className="thumb-specimen">
          <div className="thumb-specimen-shine" aria-hidden="true" />
          <span className="thumb-specimen-kicker">Glacia</span>
          <span className="thumb-specimen-title">{name ?? "Component"}</span>
          <span className="thumb-specimen-bar" />
          <span className="thumb-specimen-bar short" />
        </div>
      );
  }
}
