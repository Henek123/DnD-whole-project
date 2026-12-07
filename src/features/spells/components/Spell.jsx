import React from 'react'
import './styles/Spell.css'
import {UnmountClosed} from 'react-collapse';
import {getCachedSpell, getSpell} from '../api/spells'
import { Bookmark, Check, ChevronDown } from 'lucide-react';

const diceRollRegex = /(\b\d+d\d+\b)/gi;

const componentTooltips = {
    V: {
        title: 'Verbal (V)',
        paragraphs: [
            'Most spells require the chanting of mystic words. The words themselves aren’t the source of the spell’s power; rather, the particular combination of sounds, with specific pitch and resonance, sets the threads of magic in motion. Thus, a character who is gagged or in an area of silence, such as one created by the silence spell, can’t cast a spell with a verbal component.'
        ]
    },
    S: {
        title: 'Somatic (S)',
        paragraphs: [
            'Spellcasting gestures might include a forceful gesticulation or an intricate set of gestures. If a spell requires a somatic component, the caster must have free use of at least one hand to perform these gestures.'
        ]
    },
    M: {
        title: 'Material (M)',
        paragraphs: [
            'Casting some spells requires particular objects, specified in parentheses in the component entry. A character can use a component pouch or a spellcasting focus (found in “Equipment”) in place of the components specified for a spell. But if a cost is indicated for a component, a character must have that specific component before he or she can cast the spell.',
            'If a spell states that a material component is consumed by the spell, the caster must provide this component for each casting of the spell.',
            'A spellcaster must have a hand free to access their spell’s material components—or to hold a spellcasting focus—but it can be the same hand that he or she uses to perform somatic components.'
        ]
    }
};

function formatDescription(text) {
    return text.split(diceRollRegex).map((part, index) =>
        index % 2 === 1 ? <b key={index}>{part}</b> : part
    );
}

function renderComponents(components, detailsId) {
    return components.map((item, index) => {
        const tooltip = componentTooltips[item];
        const tooltipId = `${detailsId}-component-${index}`;
        return <React.Fragment key={`${item}-${index}`}>
            {tooltip ? <span
                className='component-tooltip-trigger'
                tabIndex={0}
                aria-describedby={tooltipId}
            >
                {item}
                <span id={tooltipId} className='component-tooltip' role='tooltip'>
                    <b>{tooltip.title}</b>
                    {tooltip.paragraphs.map((paragraph, paragraphIndex) =>
                        <span className='component-tooltip-paragraph' key={paragraphIndex}>
                            {paragraph}
                        </span>
                    )}
                </span>
            </span> : item}
            {index === components.length - 1 ? '.' : ', '}
        </React.Fragment>;
    });
}

export default function Spell(props){
    const [spell, setSpell] = React.useState(() => getCachedSpell(props.spellIndex));
    const [visibility, setVisibility] = React.useState(false);
    const [isNearViewport, setIsNearViewport] = React.useState(
        typeof window.IntersectionObserver === 'undefined'
    );
    const [isLoading, setIsLoading] = React.useState(false);
    const [loadError, setLoadError] = React.useState(null);
    const [retryCount, setRetryCount] = React.useState(0);
    const cardRef = React.useRef(null);
    React.useEffect(() => {
        const card = cardRef.current;
        if (!card || typeof window.IntersectionObserver === 'undefined') {
            setIsNearViewport(true);
            return undefined;
        }

        const observer = new window.IntersectionObserver(
            entries => {
                if (entries.some(entry => entry.isIntersecting)) {
                    setIsNearViewport(true);
                    observer.disconnect();
                }
            },
            {rootMargin: '300px'}
        );
        observer.observe(card);
        return () => observer.disconnect();
    }, []);

    React.useEffect(() => {
        if ((!isNearViewport && !visibility) || spell) return undefined;

        let cancelled = false;
        setLoadError(null);

        getSpell(props.spellIndex)
            .then(data => {
                if (!cancelled) setSpell(data);
            })
            .catch(error => {
                if (!cancelled) setLoadError(error);
            })
            .finally(() => {
                if (!cancelled) setIsLoading(false);
            });
        if (!getCachedSpell(props.spellIndex)) {
            setIsLoading(true);
        }

        return () => {
            cancelled = true;
        };
    }, [isNearViewport, visibility, spell, props.spellIndex, retryCount]);

    function toggle(){
        setVisibility(prevState => !prevState)
    }

    //settling level on spell card
    function level(level){
        if(level === 0) return `Cantrip`
        if(level === 1) return `${level}st level`
        if(level === 2) return `${level}nd level`
        if(level === 3) return `${level}rd level`
        return `${level}th level`
    }

    const spellName = spell ? spell.name : props.nameSpell;
    const canEditSavedSpells = props.canEditSavedSpells !== false;
    const isPrepared = props.preparedSpells
        ? props.preparedSpells.includes(spellName)
        : false;
    const detailsId = React.useId();

    function prepared(event){
        if(event.target.checked === true){
            props.addPreparedSpell(spellName);
        } else{
            props.removePreparedSpell(spellName);
        }
    }

    function prepareTags(){
        if(!spell) return '';
        const tags = [];
        if(spell.level !== undefined) tags.push(level(spell.level));
        if(spell.school) tags.push(spell.school.name);
        if(spell.ritual) tags.push('Ritual');
        if(spell.classes) {
            spell.classes.forEach((item) => {
                tags.push(`${item.name}`);
            });
        }
        return tags.map(tag => <span className='tag' key={tag}>{tag}</span>);
    }

    return(
            <div ref={cardRef} className={`spell-card`}>
                <div className='spell-card-header'>
                    <div className='spell-name'>
                        {props.saved && <label className='prepared-control' title='Is prepared'>
                            <input
                                checked={isPrepared}
                                onChange={prepared}
                                className='prepared'
                                aria-label={`Prepare ${spellName}`}
                                type='checkbox'
                                disabled={!canEditSavedSpells}
                            />
                            <span className='prepared-content' aria-hidden='true'>
                                <span className='prepared-mark'><Check /></span>
                                Prepared
                            </span>
                        </label>}
                        <h2>{spellName}</h2>
                    </div>
                    <div className='spell-card-actions'>
                        <button
                                type='button'
                                className='expander'
                                aria-expanded={visibility}
                                aria-controls={detailsId}
                                title={visibility ? 'Hide spell details' : 'Show spell details'}
                                onClick={toggle}
                            >
                                <ChevronDown
                                    className={`expander-icon ${visibility ? 'is-expanded' : ''}`}
                                    aria-hidden='true'
                                />
                        </button>
                        {props.savedSpells.includes(spellName) ? 
                            <button
                                type='button'
                                title='Remove from saved spells'
                                aria-label={`Remove ${spellName} from saved spells`}
                                className='saved add-remove-top' 
                                onClick={() => {props.removeSavedSpell(spellName); if(isPrepared) props.removePreparedSpell(spellName)}}
                                disabled={!canEditSavedSpells}
                            >
                                <Bookmark/>
                            </button>:
                            <button
                                type='button'
                                title='Add to saved spells'
                                aria-label={`Add ${spellName} to saved spells`}
                                className='not-saved add-remove-top'
                                onClick={() => props.addSavedSpell(spellName)}
                                disabled={!canEditSavedSpells}
                            >
                                <Bookmark/>
                            </button>
                        }
                    </div>                  
                </div>
                <div className='spell-card-subheader'>
                    <div className='tags' aria-live='polite'>
                        {prepareTags()}
                    </div>
                    {spell && <>
                        <hr className='spell-card-subheader-divider'/>
                        <div className={`${spell.casting_time && spell.casting_time.length > 50 ? 'spell-card-subheader-bottom-long-text' : 'spell-card-subheader-bottom'}`}>
                            <p className={`${spell.casting_time && spell.casting_time.length > 50 ? 'cast-time-long' : ''}`}><b>Casting Time:</b>
                                <br/> {spell.casting_time}.
                            </p>
                            <p><b>Range:</b>
                                <br/> {spell.range}.
                            </p>
                            <p>
                                <b>Duration:</b>
                                <br/> {spell.duration}{!spell.concentration && '.'} {spell.concentration && 'Concentration.'}
                            </p>
                        </div>
                    </>}
                </div>
                <div id={detailsId}>
                <UnmountClosed isOpened={visibility}>
                    {visibility && isLoading && !spell && <p>Loading spell details...</p>}
                    {loadError && <p role='alert'>
                        Couldn’t load spell details: {loadError.message}{' '}
                        <button
                            type='button'
                            className='retry-button'
                            onClick={() => setRetryCount(count => count + 1)}
                        >Retry</button>
                    </p>}
                    {spell && <>
                        <hr style={{margin: '1em 0'}} />

                        {spell.components ? <p><b>Components:</b> {renderComponents(spell.components, detailsId)}</p> :
                        <p><b>Components:</b> None</p>}
                        <p><b>Materials:</b> {spell.material ? spell.material : 'None.'}</p>
                        {spell.classes && <p style={{marginBottom: '1.5em'}}><b>Classes:</b> {spell.classes.map((item, index) =>
                            `${item.name}${index === spell.classes.length - 1 ? '.' : ', '}`
                        )}</p>}

                        <div className='description'>{spell.desc && spell.desc.map((element, index) => <p key={index}>{formatDescription(element)}</p>)}</div>
                        {spell.higher_level && spell.higher_level.length > 0 && <>
                            <h3>Higher Level:</h3>
                            <hr />
                            <div className='description'>{spell.higher_level.map((element, index) => <p key={index}>{formatDescription(element)}</p>)}</div>
                        </>}
                    </>}
                </UnmountClosed>
                </div>
            </div>
    )
}
