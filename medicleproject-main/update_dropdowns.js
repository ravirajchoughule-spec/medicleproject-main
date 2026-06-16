const fs = require("fs");

function updateAddPurchase() {
    let c = fs.readFileSync("client/src/pages/AddPurchase.jsx", "utf8");
    
    // 1. Add Imports
    if (!c.includes("import Select")) {
        c = c.replace("import React, { useState, useEffect } from 'react';", 
            "import React, { useState, useEffect } from 'react';\nimport Select from 'react-select';\nimport CreatableSelect from 'react-select/creatable';");
    }

    // 2. Merge Cards
    c = c.replace(
        "<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px', marginBottom: '0' }}>\n          {/* Vendor Details */}\n          <div className=\"card\" style={{ marginBottom: 0 }}>",
        "<div className=\"card\" style={{ marginBottom: 0 }}>\n          <h4 className=\"card-title text-primary\" style={{ borderBottom: '1px solid hsl(var(--border))', paddingBottom: '12px', marginBottom: '20px' }}>\n            Party & Checkout Details\n          </h4>\n          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>\n            {/* Vendor Details */}\n            <div style={{ marginBottom: 0 }}>"
    );
    
    c = c.replace(
        "{/* Aggregations */}\n          <div className=\"card\" style={{ marginBottom: 0 }}>",
        "{/* Aggregations */}\n            <div style={{ marginBottom: 0 }}>"
    );
    
    // There is an extra </div> closing the grid that we don't need to change if we just added an outer div!
    // Wait, the original had:
    // <div grid>
    //   <div card>...</div>
    //   <div card>...</div>
    // </div>
    // My replacement:
    // <div card><div grid>
    //   <div inner>...</div>
    //   <div inner>...</div>
    // </div>
    // Wait, we need to add the closing </div> for the outer card.
    // The closing of the grid was `        </div>\n\n        <button\n            type="submit"`
    c = c.replace(
        "        </div>\n\n        <button\n            type=\"submit\"",
        "        </div>\n        </div>\n\n        <button\n            type=\"submit\""
    );

    // 3. Replace Party Select
    const partySelectRegex = /<select[\s\S]*?value=\{vid\}[\s\S]*?<\/select>/;
    const newPartySelect = `<Select
                required
                options={vendors.map(v => ({ value: v.id, label: v.name }))}
                value={vid ? { value: vid, label: vendors.find(v => v.id == vid)?.name } : null}
                onChange={(option) => setVid(option ? option.value : '')}
                placeholder="-- Choose Party --"
                isSearchable
                isClearable
                styles={{
                  control: (base) => ({
                    ...base,
                    borderColor: 'hsl(var(--border))',
                    padding: '2px',
                    borderRadius: 'var(--radius)',
                  })
                }}
              />`;
    c = c.replace(partySelectRegex, newPartySelect);

    // 4. Replace Medicine Input
    const medInputRegex = /<input[\s\S]*?value=\{row\.pname\}[\s\S]*?list="medicine-suggestions"\n\s*\/>/;
    const newMedInput = `<CreatableSelect
                        required
                        options={Array.from(new Set(allMedicines.map(m => m.pname))).map(pname => ({ value: pname, label: pname }))}
                        value={row.pname ? { value: row.pname, label: row.pname } : null}
                        onChange={(option) => handlePnameChange(index, option ? option.value : '')}
                        placeholder="Medicine Name"
                        isClearable
                        styles={{
                          control: (base) => ({
                            ...base,
                            minWidth: '200px'
                          })
                        }}
                      />`;
    c = c.replace(medInputRegex, newMedInput);

    fs.writeFileSync("client/src/pages/AddPurchase.jsx", c);
    console.log("AddPurchase updated");
}

function updateBillingPage() {
    let c = fs.readFileSync("client/src/pages/BillingPage.jsx", "utf8");
    
    // 1. Add Imports
    if (!c.includes("import Select")) {
        c = c.replace("import React, { useState, useEffect } from 'react';", 
            "import React, { useState, useEffect } from 'react';\nimport Select from 'react-select';");
    }

    // 2. Merge Cards
    c = c.replace(
        "<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px', marginBottom: '0' }}>\n          \n          {/* Customer Selection panel */}\n          <div className=\"card\" style={{ marginBottom: 0 }}>",
        "<div className=\"card\" style={{ marginBottom: 0 }}>\n          <h4 className=\"card-title text-primary\" style={{ borderBottom: '1px solid hsl(var(--border))', paddingBottom: '12px', marginBottom: '20px' }}>\n            Customer & Checkout Details\n          </h4>\n          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>\n            \n            {/* Customer Selection panel */}\n            <div style={{ marginBottom: 0 }}>"
    );
    
    c = c.replace(
        "{/* Pricing & Checkout Methods */}\n          <div className=\"card\" style={{ marginBottom: 0 }}>",
        "{/* Pricing & Checkout Methods */}\n            <div style={{ marginBottom: 0 }}>"
    );
    
    c = c.replace(
        "        </div>\n\n        <button\n            type=\"submit\"",
        "        </div>\n        </div>\n\n        <button\n            type=\"submit\""
    );

    // 3. Replace Customer Select
    // In BillingPage, we don't have handleCustomerChange for react-select directly. Wait, handleCustomerChange takes e. 
    // Wait, let's write inline onChange: (option) => handleCustomerChange({ target: { value: option ? option.value : '' } })
    const custSelectRegex = /<select[\s\S]*?value=\{cid\}[\s\S]*?<\/select>/;
    const newCustSelect = `<Select
                required
                options={customers.map(c => ({ value: c.cid, label: c.cname }))}
                value={cid ? { value: cid, label: customers.find(c => c.cid == cid)?.cname } : null}
                onChange={(option) => handleCustomerChange({ target: { value: option ? option.value : '' } })}
                placeholder="-- Choose Customer --"
                isSearchable
                isClearable
                styles={{
                  control: (base) => ({
                    ...base,
                    borderColor: 'hsl(var(--border))',
                    padding: '2px',
                    borderRadius: 'var(--radius)',
                  })
                }}
              />`;
    c = c.replace(custSelectRegex, newCustSelect);

    // 4. Replace Medicine Select
    const medSelectRegex = /<select[\s\S]*?value=\{row\.product\}[\s\S]*?<\/select>/;
    const newMedSelect = `<Select
                          required
                          options={allMedicines.map(m => ({ value: m.id, label: \`\${m.pname} | \${m.packing} | B:\${m.batchid} | ₹\${m.mrp}\` }))}
                          value={row.product ? { value: row.product, label: \`\${allMedicines.find(m => m.id == row.product)?.pname} | \${allMedicines.find(m => m.id == row.product)?.packing} | B:\${allMedicines.find(m => m.id == row.product)?.batchid} | ₹\${allMedicines.find(m => m.id == row.product)?.mrp}\` } : null}
                          onChange={(option) => handleProductChange(index, option ? option.value : '')}
                          placeholder="Search Medicine..."
                          isSearchable
                          isClearable
                          styles={{
                            control: (base) => ({
                              ...base,
                              minWidth: '280px'
                            })
                          }}
                        />`;
    c = c.replace(medSelectRegex, newMedSelect);

    fs.writeFileSync("client/src/pages/BillingPage.jsx", c);
    console.log("BillingPage updated");
}

try {
    updateAddPurchase();
    updateBillingPage();
} catch (err) {
    console.error(err);
}
