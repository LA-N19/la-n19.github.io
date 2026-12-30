import { useMemo, useState } from 'react'
import JscadPreview from './JscadPreview.jsx'
import {
  getDefaultParameters,
  getProduct,
  productCatalog,
} from './catalog.js'

const panelStyle = {
  background: '#f3f1e8',
  border: '1px solid #d9d2c4',
  padding: '24px',
}

function yamlValue(value) {
  if (typeof value === 'string') return JSON.stringify(value)
  if (typeof value === 'boolean') return value ? 'true' : 'false'
  return String(value)
}

function createOrderDraft(positions) {
  const lines = [
    'Anfrage / Produktionsentwurf',
    '',
    `Positionen: ${positions.length}`,
  ]

  positions.forEach((position, index) => {
    const product = getProduct(position.productId)
    lines.push('')
    lines.push(`${index + 1}. ${product.name}`)
    lines.push(`   Menge: ${position.quantity}`)
    lines.push(`   Vorschau-Modul: ${product.previewModule}`)
    lines.push(`   Produktion: ${product.production.source}`)
    lines.push(`   Objekt-ID: ${product.production.objectId}`)
    Object.entries(position.parameters).forEach(([name, value]) => {
      lines.push(`   ${name}: ${String(value)}`)
    })
  })

  return lines.join('\n')
}

function createYamlDraft(positions) {
  const lines = ['# Aus dem Web-Konfigurator erzeugter Produktionsentwurf', 'jobs:']
  positions.forEach((position, index) => {
    const product = getProduct(position.productId)
    if (product.production.source !== 'solidcraft') return
    lines.push(`  - id: web_${position.id}_${index + 1}`)
    lines.push(`    object_id: ${product.production.objectId}`)
    lines.push(`    source: ${product.production.sourceFile}`)
    lines.push('    parameters:')
    Object.entries(position.parameters).forEach(([name, value]) => {
      lines.push(`      ${name}: ${yamlValue(value)}`)
    })
    lines.push('    export:')
    lines.push('      mode: individual_bodies')
    lines.push('      body_selection: auto')
    lines.push('      formats: [3mf]')
    lines.push('      output_name: "{object_id}_{body}"')
    lines.push('    slice:')
    lines.push('      enabled: true')
    lines.push('      output_format: gcode')
    lines.push('      output_name: "{object_id}_{body}"')
  })
  return lines.join('\n')
}

export default function ModelConfigurator() {
  const [productId, setProductId] = useState(productCatalog[0].id)
  const product = getProduct(productId)
  const [parameters, setParameters] = useState(() => getDefaultParameters(product))
  const [quantity, setQuantity] = useState(1)
  const [positions, setPositions] = useState([])
  const [draft, setDraft] = useState('')
  const [yamlDraft, setYamlDraft] = useState('')

  const previewParameters = useMemo(() => parameters, [parameters])

  function chooseProduct(id) {
    const nextProduct = getProduct(id)
    setProductId(id)
    setParameters(getDefaultParameters(nextProduct))
  }

  function setParameter(name, value) {
    setParameters((current) => ({ ...current, [name]: value }))
  }

  function addPosition() {
    const position = {
      id: `${Date.now()}_${positions.length + 1}`,
      productId,
      parameters: { ...parameters },
      quantity: Math.max(1, Number(quantity) || 1),
    }
    const nextPositions = [...positions, position]
    setPositions(nextPositions)
    setDraft(createOrderDraft(nextPositions))
    setYamlDraft(createYamlDraft(nextPositions))
  }

  function removePosition(id) {
    const nextPositions = positions.filter((position) => position.id !== id)
    setPositions(nextPositions)
    setDraft(createOrderDraft(nextPositions))
    setYamlDraft(createYamlDraft(nextPositions))
  }

  async function copyDraft(value) {
    await navigator.clipboard.writeText(value)
  }

  return (
    <section id="modellkonfigurator" style={{ padding: '80px 5vw', background: '#fff' }}>
      <div style={{ maxWidth: '1240px', margin: '0 auto' }}>
        <p className="eyebrow eyebrow--dark">KONFIGURIERBARER MODELLREPOSITORY-PROTOTYP</p>
        <h2>Parameter ändern.<br /><em>Vorschau sehen.</em></h2>
        <p style={{ maxWidth: '760px' }}>
          Das Modell wird im Browser mit JSCAD erzeugt. Die finale Druckdatei bleibt bei
          SolidCraft, wenn das Produkt dort als Produktionsquelle geführt wird.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(280px, 390px) 1fr', gap: '24px', marginTop: '32px' }}>
          <div style={panelStyle}>
            <label className="field">
              <span>Produkt</span>
              <select value={productId} onChange={(event) => chooseProduct(event.target.value)}>
                {productCatalog.map((entry) => (
                  <option key={entry.id} value={entry.id}>{entry.name}</option>
                ))}
              </select>
            </label>
            <p>{product.description}</p>

            {product.parameters.map((parameter) => (
              <label className="field" key={parameter.name}>
                <span>{parameter.label}</span>
                {parameter.type === 'checkbox' ? (
                  <input
                    checked={Boolean(parameters[parameter.name])}
                    onChange={(event) => setParameter(parameter.name, event.target.checked)}
                    type="checkbox"
                  />
                ) : (
                  <input
                    type={parameter.type === 'number' ? 'number' : 'text'}
                    value={parameters[parameter.name] ?? ''}
                    onChange={(event) => setParameter(
                      parameter.name,
                      parameter.type === 'number'
                        ? Number(event.target.value)
                        : event.target.value,
                    )}
                  />
                )}
              </label>
            ))}

            <label className="field">
              <span>Menge</span>
              <input
                min="1"
                type="number"
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
              />
            </label>
            <button className="button button--dark" onClick={addPosition} type="button">
              Zur Bestellung hinzufügen
            </button>
          </div>

          <div style={{ ...panelStyle, padding: '0', overflow: 'hidden' }}>
            <JscadPreview module={product.previewModule} parameters={previewParameters} />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginTop: '24px' }}>
          <div style={panelStyle}>
            <h3>Bestellpositionen</h3>
            {positions.length === 0 && <p>Noch keine Positionen.</p>}
            {positions.map((position) => {
              const entry = getProduct(position.productId)
              return (
                <div key={position.id} style={{ borderTop: '1px solid #d9d2c4', padding: '12px 0' }}>
                  <strong>{entry.name} × {position.quantity}</strong>
                  <div>{Object.entries(position.parameters).map(([name, value]) => `${name}: ${value}`).join(' · ')}</div>
                  <button onClick={() => removePosition(position.id)} type="button">Entfernen</button>
                </div>
              )
            })}
            {draft && (
              <>
                <textarea readOnly rows="10" value={draft} style={{ width: '100%' }} />
                <button onClick={() => copyDraft(draft)} type="button">Anfrageentwurf kopieren</button>
              </>
            )}
          </div>

          <div style={panelStyle}>
            <h3>SolidCraft-/YAML-Entwurf</h3>
            <p>
              Dieser Entwurf folgt dem Schema von <code>solidcraft_convert.yaml</code>.
              Die vorhandene Python-Pipeline kann die Jobs anschließend exportieren und slicen.
            </p>
            {yamlDraft && (
              <>
                <textarea readOnly rows="18" value={yamlDraft} style={{ width: '100%', fontFamily: 'monospace' }} />
                <button onClick={() => copyDraft(yamlDraft)} type="button">YAML-Entwurf kopieren</button>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
