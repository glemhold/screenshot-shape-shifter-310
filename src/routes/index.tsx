import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";

export const Route = createFileRoute("/")({
  component: Index,
});

type Model = "male" | "female";
type Category = "shirts" | "pants" | "shoes";

type Garment = {
  name: string;
  src: string;
  scale: number;
  x: number;
  y: number;
};

type Wardrobe = Record<Model, Record<Category, Garment | null>>;

type SavedLook = {
  id: string;
  name: string;
  model: Model;
  garments: Record<Category, Garment | null>;
  date: string;
};

const emptyWardrobe: Wardrobe = {
  male: { shirts: null, pants: null, shoes: null },
  female: { shirts: null, pants: null, shoes: null },
};

const categories: Category[] = ["shirts", "pants", "shoes"];

const modelImages: Record<Model, string> = {
  male: "/images/IMG_5319.jpeg",
  female: "/images/IMG_5320.jpeg",
};

const categoryNames: Record<Category, string> = {
  shirts: "Tops",
  pants: "Pants",
  shoes: "Shoes",
};

function readSaved<T,>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

function Index() {
  const [model, setModel] = useState<Model>("male");
  const [category, setCategory] = useState<Category>("shirts");
  const [wardrobe, setWardrobe] = useState<Wardrobe>(emptyWardrobe);
  const [savedLooks, setSavedLooks] = useState<SavedLook[]>([]);
  const [showSaved, setShowSaved] = useState(false);
  const [feedback, setFeedback] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

  const currentGarments = wardrobe[model];
  const selectedGarment = currentGarments[category];

  useEffect(() => {
    setWardrobe(readSaved("anomie-tryon-wardrobe", emptyWardrobe));
    setSavedLooks(readSaved("anomie-tryon-saved-looks", []));
  }, []);

  useEffect(() => {
    localStorage.setItem("anomie-tryon-wardrobe", JSON.stringify(wardrobe));
  }, [wardrobe]);

  useEffect(() => {
    localStorage.setItem("anomie-tryon-saved-looks", JSON.stringify(savedLooks));
  }, [savedLooks]);

  function updateGarment(
    targetCategory: Category,
    updates: Partial<Garment>,
  ) {
    setWardrobe((previous) => {
      const existing = previous[model][targetCategory];
      if (!existing) return previous;

      return {
        ...previous,
        [model]: {
          ...previous[model],
          [targetCategory]: { ...existing, ...updates },
        },
      };
    });
  }

  function uploadGarment(file: File) {
    if (!file.type.startsWith("image/")) {
      setFeedback("Please choose an image file.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const image = reader.result;
      if (typeof image !== "string") return;

      const newGarment: Garment = {
        name: file.name.replace(/\.[^/.]+$/, ""),
        src: image,
        scale: 1,
        x: 0,
        y: 0,
      };

      setWardrobe((previous) => ({
        ...previous,
        [model]: {
          ...previous[model],
          [category]: newGarment,
        },
      }));

      setFeedback(`${categoryNames[category]} uploaded.`);
    };

    reader.onerror = () => {
      setFeedback("The image could not be opened. Try another file.");
    };

    reader.readAsDataURL(file);
  }

  function removeGarment() {
    setWardrobe((previous) => ({
      ...previous,
      [model]: {
        ...previous[model],
        [category]: null,
      },
    }));
    setFeedback(`${categoryNames[category]} removed.`);
  }

  function resetAdjustment() {
    updateGarment(category, { scale: 1, x: 0, y: 0 });
  }

  function saveLook() {
    const name = window.prompt("Name this outfit:");
    if (!name?.trim()) return;

    const newLook: SavedLook = {
      id: `${Date.now()}`,
      name: name.trim(),
      model,
      garments: { ...currentGarments },
      date: new Date().toLocaleDateString(),
    };

    setSavedLooks((previous) => [newLook, ...previous]);
    setFeedback("Outfit saved.");
  }

  function loadLook(look: SavedLook) {
    setModel(look.model);
    setWardrobe((previous) => ({
      ...previous,
      [look.model]: { ...look.garments },
    }));
    setShowSaved(false);
    setFeedback(`Loaded "${look.name}".`);
  }

  function deleteLook(id: string) {
    setSavedLooks((previous) => previous.filter((look) => look.id !== id));
    setFeedback("Saved outfit deleted.");
  }

  function garmentStyle(item: Garment): CSSProperties {
    return {
      transform: `translate(${item.x}%, ${item.y}%) scale(${item.scale})`,
    };
  }

  return (
    <>
      <header className="site-header">
        <a className="brand" href="/">
          ANOMIE<span className="brand-dot">®</span>
        </a>

        <nav>
          <span className="nav-current">VIRTUAL STUDIO</span>
          <button
            className="saved-nav"
            onClick={() => setShowSaved((value) => !value)}
          >
            SAVED LOOKS <span className="nav-count">{savedLooks.length}</span>
          </button>
        </nav>

        <span className="header-edition">ANOMIE_ENT / STYLE LAB</span>
      </header>

      <main className="studio-main">
        <section className="page-intro">
          <div>
            <div className="eyebrow">
              <span className="status-dot" />
              DIGITAL FITTING ROOM
            </div>
            <h1>
              THE STYLE STUDIO<span className="title-period">.</span>
            </h1>
          </div>

          <div className="intro-note">
            <span>YOUR LOOK. YOUR RULES.</span>
            <span>BUILD AND SAVE YOUR OUTFIT.</span>
          </div>
        </section>

        {showSaved ? (
          <section>
            <div className="wardrobe-heading">
              <div>
                <div className="eyebrow">YOUR COLLECTION</div>
                <h2>Saved looks</h2>
              </div>
              <button onClick={() => setShowSaved(false)}>BACK TO STUDIO</button>
            </div>

            {savedLooks.length === 0 ? (
              <div className="gallery-empty">
                <h3>No saved outfits yet.</h3>
                <p>Build an outfit and save it to see it here.</p>
              </div>
            ) : (
              <div className="gallery-grid">
                {savedLooks.map((look) => (
                  <article className="saved-look" key={look.id}>
                    <div className="model-stage compact-stage">
                      <div className="model-scene">
                        <img
                          className="base-model"
                          src={modelImages[look.model]}
                          alt={`${look.model} model`}
                        />

                        {categories.map((itemCategory) => {
                          const garment = look.garments[itemCategory];
                          if (!garment) return null;

                          return (
                            <div
                              key={itemCategory}
                              className={`clothing-layer cutout-layer ${itemCategory}`}
                              style={garmentStyle(garment)}
                            >
                              <img src={garment.src} alt={garment.name} />
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="saved-look-info">
                      <h3>{look.name}</h3>
                      <span>
                        {look.model} model · {look.date}
                      </span>
                      <div>
                        <button onClick={() => loadLook(look)}>LOAD LOOK</button>
                        <button onClick={() => deleteLook(look.id)}>
                          DELETE
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        ) : (
          <>
            <section className="workspace">
              <div className="preview-panel">
                <div className="preview-header">
                  <div className="eyebrow">LIVE PREVIEW</div>

                  <div className="model-toggle">
                    <button
                      onClick={() => setModel("male")}
                      style={{
                        background: model === "male" ? "#191919" : "transparent",
                        color: model === "male" ? "#fff" : "#191919",
                      }}
                    >
                      MALE
                    </button>
                    <button
                      onClick={() => setModel("female")}
                      style={{
                        background: model === "female" ? "#191919" : "transparent",
                        color: model === "female" ? "#fff" : "#191919",
                      }}
                    >
                      FEMALE
                    </button>
                  </div>
                </div>

                <div className="model-stage">
                  <span className="stage-corner top-left" />
                  <span className="stage-corner top-right" />
                  <span className="stage-corner bottom-left" />
                  <span className="stage-corner bottom-right" />
                  <div className="stage-wordmark">ANOMIE</div>

                  <div className="model-scene">
                    <img
                      className="base-model"
                      src={modelImages[model]}
                      alt={`${model} fashion model`}
                    />

                    {categories.map((itemCategory) => {
                      const garment = currentGarments[itemCategory];
                      if (!garment) return null;

                      return (
                        <div
                          key={`${model}-${itemCategory}`}
                          className={`clothing-layer cutout-layer ${itemCategory}`}
                          style={garmentStyle(garment)}
                        >
                          <img src={garment.src} alt={garment.name} />
                        </div>
                      );
                    })}
                  </div>

                  <div className="stage-caption">
                    <span>ANOMIE_ENT / VIRTUAL FITTING</span>
                    <span className="small-cross">＋</span>
                    <span>{model.toUpperCase()} MODEL</span>
                  </div>
                </div>

                <div className="preview-tools">
                  <span>
                    <span className="status-dot" />
                    PREVIEW ACTIVE
                  </span>
                  <div>
                    <button
                      title="Reset current garment adjustment"
                      onClick={resetAdjustment}
                    >
                      ↺
                    </button>
                    <span className="tool-divider" />
                    <button title="Remove current garment" onClick={removeGarment}>
                      ×
                    </button>
                  </div>
                </div>

                <div className="model-notice">
                  <span>Garments are displayed as image overlays.</span>
                  <span>{model.toUpperCase()} / 01</span>
                </div>
              </div>

              <div className="wardrobe-panel">
                <div className="wardrobe-heading">
                  <div>
                    <div className="eyebrow">01 / BUILD YOUR OUTFIT</div>
                    <h2>The wardrobe</h2>
                  </div>
                  <span className="model-label">{model.toUpperCase()} MODEL</span>
                </div>

                <div className="category-tabs">
                  {categories.map((itemCategory) => (
                    <button
                      key={itemCategory}
                      className={category === itemCategory ? "active" : ""}
                      onClick={() => setCategory(itemCategory)}
                    >
                      {categoryNames[itemCategory].toUpperCase()}
                    </button>
                  ))}
                </div>

                <div className="catalog-heading">
                  <h3>YOUR {categoryNames[category].toUpperCase()}</h3>
                  {selectedGarment && (
                    <button onClick={removeGarment}>REMOVE ITEM ×</button>
                  )}
                </div>

                <div className="product-grid">
                  {selectedGarment && (
                    <button
                      className="product-card selected"
                      onClick={() => setFeedback("This item is currently selected.")}
                    >
                      <div className="product-art cutout-art">
                        <img src={selectedGarment.src} alt={selectedGarment.name} />
                        <span className="product-check">✓</span>
                      </div>
                      <div className="product-details">
                        <strong>{selectedGarment.name}</strong>
                        <span>Currently selected</span>
                      </div>
                    </button>
                  )}

                  {category === "shoes" && !selectedGarment && (
                    <div className="product-card">
                      <div className="product-art none-art">
                        <span className="sock-pair">◡ ◡</span>
                        <span className="sample-tag">DEFAULT</span>
                      </div>
                      <div className="product-details">
                        <strong>Socks</strong>
                        <span>Default footwear</span>
                      </div>
                    </div>
                  )}

                  <button
                    className="upload-tile"
                    onClick={() => fileInput.current?.click()}
                  >
                    <span className="upload-icon">＋</span>
                    <strong>UPLOAD YOUR {categoryNames[category].toUpperCase()}</strong>
                    <span>Choose an image from your device</span>
                  </button>

                  <input
                    ref={fileInput}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    hidden
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) uploadGarment(file);
                      event.target.value = "";
                    }}
                  />
                </div>

                <p className="sample-note">
                  TIP: Transparent PNG images work best for clothing overlays.
                </p>

                {selectedGarment && (
                  <section className="adjust-section">
                    <button className="adjust-heading">
                      ADJUST SELECTED ITEM
                    </button>

                    <div className="adjust-controls">
                      <div className="adjust-label">
                        <span>{selectedGarment.name}</span>
                        <button onClick={resetAdjustment}>RESET</button>
                      </div>

                      <label className="range-label">
                        <span>SIZE</span>
                        <input
                          type="range"
                          min="0.5"
                          max="1.8"
                          step="0.01"
                          value={selectedGarment.scale}
                          onChange={(event) =>
                            updateGarment(category, {
                              scale: Number(event.target.value),
                            })
                          }
                        />
                        <output>
                          {Math.round(selectedGarment.scale * 100)}%
                        </output>
                      </label>

                      <label className="range-label">
                        <span>LEFT / RIGHT</span>
                        <input
                          type="range"
                          min="-30"
                          max="30"
                          step="1"
                          value={selectedGarment.x}
                          onChange={(event) =>
                            updateGarment(category, {
                              x: Number(event.target.value),
                            })
                          }
                        />
                        <output>{selectedGarment.x}</output>
                      </label>

                      <label className="range-label">
                        <span>UP / DOWN</span>
                        <input
                          type="range"
                          min="-30"
                          max="30"
                          step="1"
                          value={selectedGarment.y}
                          onChange={(event) =>
                            updateGarment(category, {
                              y: Number(event.target.value),
                            })
                          }
                        />
                        <output>{selectedGarment.y}</output>
                      </label>
                    </div>
                  </section>
                )}
              </div>
            </section>

            <section className="look-summary">
              <div className="look-heading">
                <div className="eyebrow">02 / YOUR CURRENT FIT</div>
                <strong>Outfit overview</strong>
              </div>

              <div className="look-pieces">
                {categories.map((itemCategory) => (
                  <div key={itemCategory}>
                    <span>{categoryNames[itemCategory]}</span>
                    <strong>
                      {currentGarments[itemCategory]?.name ??
                        (itemCategory === "shoes" ? "Socks" : "Not selected")}
                    </strong>
                  </div>
                ))}
              </div>

              <div className="look-actions">
                <button onClick={() => setShowSaved(true)}>VIEW SAVED</button>
                <button className="save-button" onClick={saveLook}>
                  SAVE OUTFIT <span>↗</span>
                </button>
              </div>
            </section>

            <p className="studio-feedback" role="status">
              {feedback}
            </p>
          </>
        )}

        <footer className="site-footer">
          <span>ANOMIE_ENT © 2026</span>
          <span>FOR THOSE WHO FEEL UNSEEN.</span>
          <span>STYLE STUDIO / DIGITAL EXPERIENCE</span>
        </footer>
      </main>
    </>
  );
}
