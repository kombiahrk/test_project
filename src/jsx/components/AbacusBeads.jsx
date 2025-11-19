import React from 'react';

// This is a simple Bead component. It's just an image.
const BeadImage = () => (
    <img
        src={`${window.location.origin}${import.meta.env.BASE_URL}abacus/abacus_beads.webp`} // Make sure this path is correct for your project
        alt="Abacus Bead"
        style={{ width: '32px', height: 'auto', margin: '1px 3px' }}
    />
);

const AbacusBeads = ({ value }) => {
    // Return nothing if the value is not a positive number, mimicking the @if in Blade
    if (isNaN(value) || value <= 0) {
        return null;
    }

    // Convert the number to a string to iterate over its digits
    const digits = String(value).split('');

    return (
        // This is the outer container, replacing the float/clearfix with modern Flexbox
        <div style={{ display: 'flex', justifyContent: 'center', gap: '5px', minHeight: '150px', alignItems: 'center' }}>
            {digits.map((digitChar, index) => {
                const digit = parseInt(digitChar, 10);

                // --- Abacus Logic ---
                const isUpperBeadActive = digit >= 5;
                const lowerBeadsCount = digit % 5;
                const showDot = index === digits.length - 1; 

                return (
                    // This is the container for a single rod/digit column
                    <div className='bead_column'
                        key={index}
                        style={{
                            width: '40px',
                            border: '1px solid #CCCCCC',
                            minHeight: '180px',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            padding: '10px 0',
                            margin: '5px 0',
                        }}
                    >
                        {/* ----- Upper Deck (Heaven Bead) ----- */}
                        <div style={{ height: '32px', display: 'flex', alignItems: 'flex-end' }}>
                            {isUpperBeadActive ? <BeadImage /> : <div style={{ height: '24px' }} />}
                        </div>

                        {/* ----- Beam ----- */}
                        <hr 
                            style={{ width: '100%', padding: 0, margin: '2px 0', borderTop: '1px solid rgba(0,0,0,.1)' }} 
                            className={`bead_hr ${showDot ? "bead_hr_dot" : ""}`}
                        />

                        {/* ----- Lower Deck (Earth Beads) ----- */}
                        <div style={{ height: '90px', display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                            {/* Render the active lower beads */}
                            {Array.from({ length: lowerBeadsCount }).map((_, i) => <BeadImage key={i} />)}
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export default AbacusBeads;