export default function CharacterTraitsColumn({ values, onFieldChange }) {
  return (
    <div className="third-column flex-col">
                 <div className="character flex-col">
                   <div className="flex-col border-square">
                     <textarea id="traits" className="text-input" defaultValue={values["traits"] ?? ""} onChange={onFieldChange}></textarea>
                     <p>PERSONALITY TRAITS</p>
                   </div>
                   <div className="flex-col border-square">
                     <textarea id="ideals" className="text-input" defaultValue={values["ideals"] ?? ""} onChange={onFieldChange}></textarea>
                     <p>IDEALS</p>
                   </div>
                   <div className="flex-col border-square">
                     <textarea id="bonds" className="text-input" defaultValue={values["bonds"] ?? ""} onChange={onFieldChange}></textarea>
                     <p>BONDS</p>
                   </div>
                   <div className="flex-col border-square">
                     <textarea id="flaws" className="text-input" defaultValue={values["flaws"] ?? ""} onChange={onFieldChange}></textarea>
                     <p>FLAWS</p>
                   </div>
                 </div>
                 <div className="features-container flex-col border-square">
                   <textarea id="features" className="text-input" defaultValue={values["features"] ?? ""} onChange={onFieldChange}></textarea>
                   <p>FEATURES & TRAITS</p>
                 </div>
               </div>
  );
}
