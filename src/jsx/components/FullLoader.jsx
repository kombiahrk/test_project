import React from "react";

const FullLoader = () => {
  return (
    <>
        <style>{`
            .full-loader {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(255, 255, 255, 0.95);
                z-index: 9999;
                display: flex;
                flex-direction: column;
                justify-content: center;
                align-items: center;
            }

            .full-loader .spinner {
                width: 60px;
                height: 60px;
                border: 6px solid #fff;
                border-top: 6px solid var(--primary);
                border-radius: 50%;
                animation: spin 1s linear infinite;
            }
            @keyframes spin {
                100% {
                    transform: rotate(360deg);
                }
            }
        `}</style>
        <div className="full-loader">
        <div className="spinner"></div>
        </div>
    </>
  );
};

export default FullLoader;
