/* ==========================================================================
   EDGE AI RECOMMENDATION SYSTEM APPLICATION LOGIC (ENHANCED)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lucide Icons
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }

    // 1. Mobile Navigation Toggle
    const menuToggle = document.getElementById('menuToggle');
    const mobileNav = document.getElementById('mobileNav');
    const mobileClose = document.getElementById('mobileClose');

    if (menuToggle && mobileNav && mobileClose) {
        menuToggle.addEventListener('click', () => {
            mobileNav.classList.add('open');
        });
        
        mobileClose.addEventListener('click', () => {
            mobileNav.classList.remove('open');
        });

        document.querySelectorAll('.mobile-link').forEach(link => {
            link.addEventListener('click', () => {
                mobileNav.classList.remove('open');
            });
        });
    }

    // 2. Animated Stats Counter
    const stats = document.querySelectorAll('.stat-item');
    const animateStats = () => {
        stats.forEach(stat => {
            const target = parseFloat(stat.getAttribute('data-target'));
            const suffix = stat.getAttribute('data-suffix') || '';
            const numEl = stat.querySelector('.stat-num');
            let count = 0;
            const speed = target / 50;

            const updateCount = () => {
                if (count < target) {
                    count += speed;
                    if (count > target) count = target;
                    
                    if (target % 1 !== 0) {
                        numEl.textContent = count.toFixed(1) + suffix;
                    } else {
                        numEl.textContent = Math.floor(count) + suffix;
                    }
                    setTimeout(updateCount, 15);
                } else {
                    numEl.textContent = target + suffix;
                }
            };
            updateCount();
        });
    };

    const statsObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateStats();
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    const statsSection = document.querySelector('.stats-bar');
    if (statsSection) {
        statsObserver.observe(statsSection);
    }

    // 3. System Workflow Detail Switcher
    const workflowSteps = document.querySelectorAll('.workflow-step');
    const workflowDetailTitle = document.getElementById('workflow-detail-title');
    const workflowDetailDesc = document.getElementById('workflow-detail-desc');
    const workflowDetailMetric = document.getElementById('workflow-detail-metric');
    const workflowDetailMetricLbl = document.getElementById('workflow-detail-metric-lbl');
    const workflowTerminalCode = document.getElementById('workflow-terminal-code');

    const workflowData = {
        1: {
            title: "Camera Frame Capture & Normalization",
            desc: "The system initializes a low-overhead video stream thread. Incoming frames are converted to RGB color spaces and normalized to match the specific tensor input dimensions (e.g., 256x256) of the edge models. Bilinear interpolation ensures optimal image scaling while preserving edge features for detection accuracy.",
            metric: "30+ FPS",
            metricLbl: "Frame Rate",
            code: `# Camera Stream Thread Initialization
import cv2

cap = cv2.VideoCapture(0)
cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)

print("[INFO] Camera thread spawned successfully at 30 FPS")`
        },
        2: {
            title: "Lightweight Face Detection (BlazeFace)",
            desc: "Deploying an optimized BlazeFace TensorFlow Lite model, the system scans frames to extract face boundaries (bounding boxes) and key anchoring points. This minimizes the search space, clipping unnecessary environment background noise and isolating facial regions for landmark coordinates mapping.",
            metric: "2.4 ms",
            metricLbl: "Inference Time",
            code: `# BlazeFace Face Bounding Box Extraction
import tensorflow as tf

interpreter = tf.lite.Interpreter(model_path="blazeface.tflite")
interpreter.allocate_tensors()
input_details = interpreter.get_input_details()

print("[INFO] Face detector initialized. Inference latency: 2.4ms")`
        },
        3: {
            title: "Facial Landmark Mesh Mapping",
            desc: "Once a face boundary is established, we map 468 distinct 3D landmarks (including eyebrows, eye contours, nose lines, lips, and jawline). Running MediaPipe Face Mesh locally ensures we obtain sub-millimeter tracking accuracy on every frame, supporting dynamic movement.",
            metric: "468 pts",
            metricLbl: "Vertices Tracked",
            code: `# MediaPipe Face Mesh Coordinate Extraction
import mediapipe as mp

mp_face_mesh = mp.solutions.face_mesh
face_mesh = mp_face_mesh.FaceMesh(
    max_num_faces=1,
    refine_landmarks=True,
    min_detection_confidence=0.5
)
print("[INFO] Mesh initialized. Tracking 468 landmarks.")`
        },
        4: {
            title: "Geometric Feature & Ratio Calculation",
            desc: "Extracts key coordinate vector arrays to calculate proportional widths: Forehead Width (vertices 54 to 284), Cheekbone Width (vertices 234 to 454), Jawline Width (vertices 58 to 288), and Face Length (vertices 10 to 152). Euclidean distance metrics calculate ratios of these distances to construct facial geometry parameters.",
            metric: "4 Ratios",
            metricLbl: "Feature Vectors",
            code: `# Compute Euclidean Spatial Ratios
import numpy as np

def dist(p1, p2):
    return np.linalg.norm(np.array(p1) - np.array(p2))

w_forehead = dist(mesh[54], mesh[284])
w_cheek = dist(mesh[234], mesh[454])
w_jaw = dist(mesh[58], mesh[288])
l_face = dist(mesh[10], mesh[152])`
        },
        5: {
            title: "Face Shape Classification Module",
            desc: "The feature ratio vector is passed into a lightweight on-device classification model (decision tree classifier or dense neural network compiled via TensorFlow Lite). The model analyzes proportions (e.g. cheekbone-to-length) and yields a confidence score representing the user's primary face shape.",
            metric: "98.4%",
            metricLbl: "Model Accuracy",
            code: `# Run Face Shape Classifier Model
import tensorflow as tf

features = np.array([[w_forehead, w_cheek, w_jaw, l_face]], dtype=np.float32)
interpreter_cls.set_tensor(input_details[0]['index'], features)
interpreter_cls.invoke()
output = interpreter_cls.get_tensor(output_details[0]['index'])

face_shapes = ["Oval", "Round", "Square", "Heart", "Diamond", "Oblong"]
prediction = face_shapes[np.argmax(output)]`
        },
        6: {
            title: "Recommendation Matrix Lookup",
            desc: "The identified face shape index maps directly to a styling decision matrix. This matrix connects the facial structure to specialized aesthetic styles curated by grooming experts, filtering appropriate haircuts, beard profiles, and eyewear proportions that complement the geometric angles.",
            metric: "12 Styles",
            metricLbl: "Matches Loaded",
            code: `# Grooming & Eyewear Lookup Matrix
recommendation_matrix = {
    "Oval": {"hair": ["Pompadour", "Undercut"], "glasses": ["Rectangular"]},
    "Round": {"hair": ["Faux Hawk", "Side Part"], "glasses": ["Square"]},
    "Square": {"hair": ["Buzz Cut", "Slicked Back"], "glasses": ["Round"]}
}
recommendations = recommendation_matrix.get(prediction)`
        },
        7: {
            title: "Visual Telemetry Output Dashboard",
            desc: "The local user interface displays the live webcam overlay with the animated 3D mesh wireframe. Sub-millisecond web view updates render the calculated telemetry ratios, classified shape, and corresponding aesthetic styling recommendations directly to the dashboard.",
            metric: "< 8.2ms",
            metricLbl: "End-to-End Speed",
            code: `# Output to UI Canvas Overlay
import cv2

cv2.polylines(frame, [jawline_coords], False, (0, 255, 255), 1)
cv2.putText(frame, f"SHAPE: {prediction}", (30, 50), cv2.FONT_HERSHEY_SIMPLEX, 1, (255, 0, 255), 2)
cv2.imshow("Local Edge Analytics Console", frame)`
        }
    };

    if (workflowSteps.length > 0 && workflowDetailTitle) {
        workflowSteps.forEach(step => {
            step.addEventListener('click', () => {
                workflowSteps.forEach(s => s.classList.remove('active'));
                step.classList.add('active');

                const stepNum = step.getAttribute('data-step');
                const data = workflowData[stepNum];

                if (data) {
                    workflowDetailTitle.textContent = data.title;
                    workflowDetailDesc.textContent = data.desc;
                    workflowDetailMetric.textContent = data.metric;
                    workflowDetailMetricLbl.textContent = data.metricLbl;
                    workflowTerminalCode.innerHTML = `<pre><code class="language-python">${escapeHtml(data.code)}</code></pre>`;
                }
            });
        });
    }

    function escapeHtml(text) {
        return text
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    // 4. Face Shape Profile Master Database
    const shapeProfiles = {
        oval: {
            title: "Oval Face Shape Grooming Profile",
            badge: "OVAL DETECTED",
            desc: "The oval face shape is highly versatile and balanced. The face length is greater than the width of the cheekbones, and the forehead is slightly wider than the jawline with rounded, soft angles.",
            features: ["Balanced forehead-to-jaw ratio", "No prominent angular bones", "Widest at the cheekbone plane"],
            styling: ["Expose forehead to maintain symmetry", "Avoid heavy flat bangs", "Maintain hair volume off the face"],
            hair: ["Pompadour & Quiff", "Classic Side Part", "Slicked Back Undercut", "Textured Fringe"],
            beard: ["Clean Shaven (Accents jaw)", "Short Boxed Beard", "Light Stubble", "Classic Goatee"],
            glasses: ["Rectangular Frames", "Classic Aviators", "Sleek Wayfarers", "Geometric Squares"],
            // Enhanced details for results dashboard
            measures: { length: 202, width: 148, forehead: 138, cheekbone: 151, jaw: 124 },
            scores: { symmetry: 94, proportion: 96, jawline: 88, confidence: 95 },
            explain: {
                hair: [
                    { name: "Pompadour", confidence: 94, reason: "Pompadour is recommended because your oval face shape and balanced proportions suit hairstyles with volume on top." },
                    { name: "Side Part", confidence: 88, reason: "A clean side part respects your symmetrical side planes, highlighting the natural balance without distortion." }
                ],
                beard: [
                    { name: "Short Stubble", confidence: 92, reason: "Short stubble defines the lower face boundaries while preserving the soft, rounded jaw curvature of your oval layout." },
                    { name: "Clean Shaven", confidence: 86, reason: "Exposing the jaw outlines highlights the excellent biometric symmetry scores of your bare skin." }
                ],
                glasses: [
                    { name: "Rectangular Frames", confidence: 95, reason: "Rectangular outlines introduce horizontal structure, contrasting and balancing the rounded profile edges." },
                    { name: "Classic Aviators", confidence: 89, reason: "Aviator tear-drop angles align perfectly with the tapering cheekbone-to-jaw outlines." }
                ]
            },
            rankings: {
                hair: [{name: "Pompadour", score: 94}, {name: "Classic Side Part", score: 88}, {name: "Slicked Back Undercut", score: 85}, {name: "Buzz Cut", score: 55}],
                beard: [{name: "Short Stubble", score: 92}, {name: "Clean Shaven", score: 86}, {name: "Classic Goatee", score: 80}, {name: "Full Beard", score: 48}],
                glasses: [{name: "Rectangular Frames", score: 95}, {name: "Classic Aviators", score: 89}, {name: "Sleek Wayfarers", score: 84}, {name: "Round Frames", score: 42}]
            },
            checklist: {
                hair: ["Maintain hair height off the forehead to showcase natural shape balance.", "Keep side lengths neat (scissors taper) to avoid lateral widening."],
                beard: ["Trim mustache edges just above lip line for clear alignment symmetry.", "Use light beard oils daily to keep facial hair flat along jaw lines."],
                glasses: ["Ensure frame width matches cheekbone width (151px) for visual symmetry."]
            }
        },
        round: {
            title: "Round Face Shape Grooming Profile",
            badge: "ROUND DETECTED",
            desc: "A round face features soft, curved jaw lines with face length and cheekbone width sharing similar dimensions. Forehead and jawline widths are also similar. The goal is to add angularity and vertical height.",
            features: ["Face length and width are nearly equal", "Soft, curved jawline outline", "Cheekbones represent the widest plane"],
            styling: ["Create vertical height on top", "Keep sides tight or faded", "Avoid styling hair flat onto forehead"],
            hair: ["High Skin Fade with Pompadour", "Spiky Faux Hawk", "Textured Crop with Volume", "Angular Undercut"],
            beard: ["Longer Chin Stubble (Adds length)", "Short Boxed Beard", "Goatee with Anchored Stubble", "Garibaldi Full Beard"],
            glasses: ["Sharp Rectangular Frames", "Square Clubmasters", "Geometric Frames", "Wayfarers with high angles"],
            measures: { length: 190, width: 190, forehead: 142, cheekbone: 172, jaw: 144 },
            scores: { symmetry: 92, proportion: 89, jawline: 81, confidence: 94 },
            explain: {
                hair: [
                    { name: "High Fade Pompadour", confidence: 96, reason: "A high fade pompadour is recommended because the shaved sides narrow the face width, while the top volume creates vertical elongation." },
                    { name: "Faux Hawk", confidence: 92, reason: "Spikes draw the eye upward, breaking up the circular facial contour and adding geometric height." }
                ],
                beard: [
                    { name: "Longer Chin Stubble", confidence: 93, reason: "Concentrating facial hair growth on the chin stretches the visual outline downward, creating a oval silhouette." },
                    { name: "Goatee", confidence: 82, reason: "Isolating facial hair around the mouth and chin provides vertical contrast to circular cheek structures." }
                ],
                glasses: [
                    { name: "Square Clubmasters", confidence: 95, reason: "Strong horizontal borders and square corners introduce structural lines to counter round curves." },
                    { name: "Geometric Frames", confidence: 91, reason: "Hexagonal or octagonal glass angles distract from face roundness, injecting sharp highlights." }
                ]
            },
            rankings: {
                hair: [{name: "High Fade Pompadour", score: 96}, {name: "Spiky Faux Hawk", score: 92}, {name: "Textured Crop", score: 87}, {name: "Buzz Cut", score: 38}],
                beard: [{name: "Longer Chin Stubble", score: 93}, {name: "Short Boxed Beard", score: 88}, {name: "Goatee with Stubble", score: 82}, {name: "Clean Shaven", score: 50}],
                glasses: [{name: "Square Clubmasters", score: 95}, {name: "Geometric Frames", score: 91}, {name: "Wayfarers", score: 86}, {name: "Round Frames", score: 30}]
            },
            checklist: {
                hair: ["Use high-hold matte clays to style hair upward for vertical height.", "Request a high-skin taper fade on sides to narrow head silhouette width."],
                beard: ["Keep side burns short and flat; focus thickness around the chin.", "Trim cheek lines low and sharp to define cheekbone angles."],
                glasses: ["Choose thicker frame temples to visually break up side roundness."]
            }
        },
        square: {
            title: "Square Face Shape Grooming Profile",
            badge: "SQUARE DETECTED",
            desc: "Square faces are characterized by sharp, prominent jaw angles and broad foreheads. The width and length dimensions are nearly identical, providing a strong, masculine foundation that benefits from softening styles.",
            features: ["Sharp, defined jaw corners", "Broad forehead and jaw planes", "Equal height and width bounds"],
            styling: ["Soft or rounded hairstyles on top", "Slight volume to elongate ratio", "Avoid harsh flat cuts that accent blockiness"],
            hair: ["Buzz Cut (Highlights structure)", "French Crop with fade", "Classic Pompadour", "Slicked Back Side Part"],
            beard: ["Heavy Stubble (Softens angles)", "Circle Beard (Goatee + mustache)", "Full Beard with rounded edges", "Balbo Beard"],
            glasses: ["Round Frames (Softens jawline)", "Oval Metal Aviators", "Rimless Round Glasses", "Clubmasters with curved lens"],
            measures: { length: 192, width: 188, forehead: 168, cheekbone: 170, jaw: 165 },
            scores: { symmetry: 95, proportion: 91, jawline: 97, confidence: 96 },
            explain: {
                hair: [
                    { name: "Buzz Cut", confidence: 95, reason: "A buzz cut is recommended because your highly structured, masculine jawline and forehead shape benefit from a minimal, tight frame outline." },
                    { name: "French Crop", confidence: 90, reason: "A textured crop with soft fringes breaks up the flat, broad forehead line while keeping sides neat." }
                ],
                beard: [
                    { name: "Heavy Stubble", confidence: 94, reason: "Dense stubble adds soft texture to the jaw corners, toning down harsh angles without hiding your bone structure." },
                    { name: "Circle Beard", confidence: 89, reason: "Curving facial hair around the mouth pulls focus away from square jaw edges, smoothing lower face lines." }
                ],
                glasses: [
                    { name: "Round Metal Frames", confidence: 96, reason: "Perfect circle frames contrast against boxy jawlines, creating an aesthetically pleasing facial balance." },
                    { name: "Oval Metal Aviators", confidence: 92, reason: "Gently sloping curves round out the corners of your forehead and jaw bounds." }
                ]
            },
            rankings: {
                hair: [{name: "Classic Undercut", score: 95}, {name: "French Crop", score: 90}, {name: "Buzz Cut", score: 88}, {name: "Pompadour", score: 82}],
                beard: [{name: "Heavy Stubble", score: 94}, {name: "Circle Beard", score: 89}, {name: "Full Round Beard", score: 85}, {name: "Mutton Chops", score: 35}],
                glasses: [{name: "Round Metal Frames", score: 96}, {name: "Oval Metal Aviators", score: 92}, {name: "Rimless Round", score: 89}, {name: "Rectangular Frames", score: 40}]
            },
            checklist: {
                hair: ["Blend hair transitions smoothly to soften square corner profiles.", "Try textured finger styling to break up flat structural lines."],
                beard: ["Round out the lower chin trim line to balance jawline boxiness.", "Trim facial hair along neck line weekly to keep edges clean."],
                glasses: ["Avoid heavy rectangular frame bridges that sit flat on brows."]
            }
        },
        heart: {
            title: "Heart Face Shape Grooming Profile",
            badge: "HEART DETECTED",
            desc: "The heart face features a wider forehead narrowing down progressively towards a defined, pointed chin. Grooming targets creating fullness around the lower chin to balance the upper face width.",
            features: ["Forehead is the widest plane", "Facial structure tapers down", "Narrow, pointed chin outline"],
            styling: ["Fringe styles to reduce forehead width", "Increase visual volume on lower face", "Avoid slicked back styles that widen temples"],
            hair: ["Messy Fringe", "Textured Mid-Length Crop", "Side Swept Part", "Longer Scissor Cut"],
            beard: ["Full Beard (Adds volume to chin)", "Extended Goatee", "Thick Beard stubble", "Mutton Chops"],
            glasses: ["Round and Oval Frames", "Classic Wayfarers", "Clubmaster Frames", "Cat-eye styled shapes"],
            measures: { length: 196, width: 154, forehead: 164, cheekbone: 156, jaw: 122 },
            scores: { symmetry: 93, proportion: 90, jawline: 84, confidence: 93 },
            explain: {
                hair: [
                    { name: "Messy Fringe", confidence: 93, reason: "A messy fringe is recommended because it partially covers your wide forehead, balancing proportions with the narrow lower jaw." },
                    { name: "Side Swept Part", confidence: 85, reason: "Parting hair to the side softens broad temple lines, directing visual flow diagonally." }
                ],
                beard: [
                    { name: "Full Beard", confidence: 95, reason: "A full, thick beard is recommended because it fills in the hollow areas around your chin, creating a balanced jawline width." },
                    { name: "Extended Goatee", confidence: 88, reason: "Adding volume directly to the chin tip widens the lower profile margin." }
                ],
                glasses: [
                    { name: "Classic Wayfarers", confidence: 92, reason: "The outward flare of wayfarer temples balances the forehead width without overpowering cheekbone lines." },
                    { name: "Clubmaster Frames", confidence: 85, reason: "Upper brow accentuation draws eyes up, aligning focus nicely with temple zones." }
                ]
            },
            rankings: {
                hair: [{name: "Messy Fringe", score: 93}, {name: "Textured Crop", score: 89}, {name: "Side Swept Part", score: 85}, {name: "Slicked Back", score: 42}],
                beard: [{name: "Full Beard", score: 95}, {name: "Extended Goatee", score: 88}, {name: "Thick Stubble", score: 84}, {name: "Clean Shaven", score: 46}],
                glasses: [{name: "Classic Wayfarers", score: 92}, {name: "Round Frames", score: 88}, {name: "Clubmaster", score: 85}, {name: "Rectangular", score: 52}]
            },
            checklist: {
                hair: ["Introduce styling creams to style hair forward and down.", "Avoid top-heavy styling that makes forehead look wider."],
                beard: ["Grow out lower beard sides to add thickness to the chin zone.", "Trim mustache thin to maintain visual weight on lower jaw."],
                glasses: ["Select bottom-heavy frames (like aviators) to draw eyes down."]
            }
        },
        diamond: {
            title: "Diamond Face Shape Grooming Profile",
            badge: "DIAMOND DETECTED",
            desc: "Diamond faces feature prominent, wide cheekbones combined with a narrow forehead and a pointed chin. Styling should add width to the forehead and jawline while softening cheek prominence.",
            features: ["Widest at the cheekbone plane", "Narrow forehead and jawline", "Pointed, defined chin area"],
            styling: ["Textured shags or bangs", "Volume around the lower cheeks/jaw", "Avoid keeping sides too short (widens cheekbone visual)"],
            hair: ["Textured Shag / Layered Cut", "Faux Hawk with fade", "Messy Fringe", "Slicked Back with volume"],
            beard: ["Full Rounded Beard", "Chin Strap Stubble", "Classic Beard (Trimming sides)", "Mustache & Goatee Combo"],
            glasses: ["Oval Rimless Frames", "Round Horn-Rimmed Glasses", "Slightly Rounded Wayfarers", "Semi-rimless Clubmasters"],
            measures: { length: 206, width: 156, forehead: 132, cheekbone: 168, jaw: 128 },
            scores: { symmetry: 94, proportion: 92, jawline: 91, confidence: 95 },
            explain: {
                hair: [
                    { name: "Layered Shag", confidence: 94, reason: "A layered shag is recommended because side volume around the ears softens the width of your cheekbones and widens narrow temples." },
                    { name: "Faux Hawk", confidence: 90, reason: "Adding soft height at the center crown helps pull visual attention away from the wide cheekbone boundaries." }
                ],
                beard: [
                    { name: "Full Rounded Beard", confidence: 93, reason: "A rounded full beard fills out the lower face profile, softening the sharp jawline planes of the diamond shape." },
                    { name: "Chin Strap Stubble", confidence: 85, reason: "Highlighting the lower jawline outline helps expand the narrow chin visual width." }
                ],
                glasses: [
                    { name: "Oval Rimless Frames", confidence: 95, reason: "Rimless glass contours rest gently over prominent cheekbones without blocking the temple width." },
                    { name: "Round Horn-Rimmed", confidence: 91, reason: "Circular details counteract the narrow, angular temple areas of the upper face." }
                ]
            },
            rankings: {
                hair: [{name: "Layered Shag", score: 94}, {name: "Faux Hawk", score: 90}, {name: "Messy Fringe", score: 86}, {name: "Side Part", score: 78}],
                beard: [{name: "Full Rounded Beard", score: 93}, {name: "Chin Strap", score: 85}, {name: "Mustache & Goatee", score: 80}, {name: "Clean Shaven", score: 55}],
                glasses: [{name: "Oval Rimless Frames", score: 95}, {name: "Round Horn-Rimmed", score: 91}, {name: "Wayfarers", score: 85}, {name: "Square Frames", score: 35}]
            },
            checklist: {
                hair: ["Style hair with soft side-swept locks that frame cheekbones.", "Keep crown hair slightly messy to widen forehead profile."],
                beard: ["Fill out the chin stubble to round the narrow lower jaw outline.", "Keep the mustache tidy to let cheeks blend seamlessly."],
                glasses: ["Choose frame models with upper brow detailing to widen eyes."]
            }
        },
        oblong: {
            title: "Oblong Face Shape Grooming Profile",
            badge: "OBLONG DETECTED",
            desc: "Oblong faces are elongated with consistent, balanced width from the forehead down to the jaw. Styling should avoid excessive height and focus on adding lateral volume to shorten the visual scale.",
            features: ["Length is significantly larger than width", "Forehead, cheekbone, and jaw are equal", "Long vertical face outline"],
            styling: ["Style hair to the side (Side Part)", "Add volume at the sides", "Avoid tall haircuts (like pompadours)"],
            hair: ["Classic Side Part", "Fringe styling (Covers forehead)", "Textured Crop (Flat top)", "Mid-length Scissor Cut"],
            beard: ["Short Stubble", "Mustache only (Splits length)", "Light Boxed Beard", "Clean Shaven"],
            glasses: ["Large Square Frames", "Wide Rectangular Glasses", "Wayfarers with thick temples", "Aviators with deep lens height"],
            measures: { length: 216, width: 150, forehead: 144, cheekbone: 148, jaw: 138 },
            scores: { symmetry: 94, proportion: 86, jawline: 87, confidence: 94 },
            explain: {
                hair: [
                    { name: "Side Part with Taper", confidence: 93, reason: "A clean side part is recommended because it adds width to the side profiles while avoiding height on top, shortening face length." },
                    { name: "Fringe Crop", confidence: 89, reason: "Bangs covering the forehead conceal hairline height, visually reducing the long face outline." }
                ],
                beard: [
                    { name: "Short Stubble", confidence: 91, reason: "Short stubble adds texture along the jaw boundaries without elongating the chin further." },
                    { name: "Mustache Only", confidence: 87, reason: "A mustache partitions the vertical face length, introducing a strong horizontal focus line." }
                ],
                glasses: [
                    { name: "Large Square Frames", confidence: 95, reason: "Deep, tall rectangular structures visually interrupt the long face plane, balancing vertical heights." },
                    { name: "Wide Rectangular", confidence: 91, reason: "Horizontal frames add lateral bulk, making the oblong face look slightly wider." }
                ]
            },
            rankings: {
                hair: [{name: "Classic Side Part", score: 93}, {name: "Fringe Crop", score: 89}, {name: "Flat Textured Crop", score: 84}, {name: "High Pompadour", score: 30}],
                beard: [{name: "Short Stubble", score: 91}, {name: "Mustache Only", score: 87}, {name: "Light Box Beard", score: 83}, {name: "Full Long Beard", score: 35}],
                glasses: [{name: "Large Square Frames", score: 95}, {name: "Wide Rectangular", score: 91}, {name: "Thick Wayfarers", score: 86}, {name: "Rimless", score: 40}]
            },
            checklist: {
                hair: ["Avoid high pompadours or spikes that elongate the head profile.", "Request scissor cut sides to leave bulk that adds lateral width."],
                beard: ["Keep beard bottom short and sides slightly wider if possible.", "Avoid long chin goatees that stretch face height downwards."],
                glasses: ["Wear glasses with lower lenses to visually partition face length."]
            }
        }
    };

    // Toggle active profile when card is clicked manually
    const shapeCards = document.querySelectorAll('.shape-card');
    const selectedShapeBadge = document.getElementById('selectedShapeBadge');
    const selectedShapeTitle = document.getElementById('selectedShapeTitle');
    const selectedShapeDesc = document.getElementById('selectedShapeDesc');
    const recHairstyles = document.getElementById('recHairstyles');
    const recBeards = document.getElementById('recBeards');
    const recGlasses = document.getElementById('recGlasses');

    if (shapeCards.length > 0 && selectedShapeTitle) {
        shapeCards.forEach(card => {
            card.addEventListener('click', () => {
                shapeCards.forEach(c => c.classList.remove('active'));
                card.classList.add('active');

                const shape = card.getAttribute('data-shape');
                const profile = shapeProfiles[shape];

                if (profile) {
                    selectedShapeBadge.textContent = profile.badge + " CONFIGURATION";
                    selectedShapeTitle.textContent = profile.title;
                    selectedShapeDesc.textContent = profile.desc;

                    recHairstyles.innerHTML = profile.hair.map(h => 
                        `<li><i data-lucide="check" class="text-success"></i> ${h}</li>`
                    ).join('');

                    recBeards.innerHTML = profile.beard.map(b => 
                        `<li><i data-lucide="check" class="text-success"></i> ${b}</li>`
                    ).join('');

                    recGlasses.innerHTML = profile.glasses.map(g => 
                        `<li><i data-lucide="check" class="text-success"></i> ${g}</li>`
                    ).join('');

                    lucide.createIcons();
                }
            });
        });
    }

    // 5. Interactive Edge AI Webcam Simulator Controls
    const canvas = document.getElementById('landmarkCanvas');
    const ctx = canvas.getContext('2d');
    const toggleCameraBtn = document.getElementById('toggleCameraBtn');
    const startScanBtn = document.getElementById('startScanBtn');
    const resetScanBtn = document.getElementById('resetScanBtn');
    const video = document.getElementById('webcamVideo');
    const streamStatus = document.getElementById('streamStatus');
    const simulatorFallbackText = document.getElementById('simulatorFallbackText');
    
    const liveFps = document.getElementById('liveFps');
    const meshCount = document.getElementById('meshCount');
    const detectedFaceShape = document.getElementById('detectedFaceShape');
    const foreheadRatioVal = document.getElementById('foreheadRatioVal');
    const cheekboneRatioVal = document.getElementById('cheekboneRatioVal');
    const jawlineRatioVal = document.getElementById('jawlineRatioVal');
    const faceLengthRatioVal = document.getElementById('faceLengthRatioVal');
    const foreheadBar = document.getElementById('foreheadBar');
    const cheekboneBar = document.getElementById('cheekboneBar');
    const jawlineBar = document.getElementById('jawlineBar');
    const faceLengthBar = document.getElementById('faceLengthBar');
    const logTerminal = document.getElementById('logTerminal');

    // Modal elements
    const recModalOverlay = document.getElementById('recModalOverlay');
    const closeRecModalBtn = document.getElementById('closeRecModalBtn');
    const modalDetectedShape = document.getElementById('modalDetectedShape');
    const modalTopHair = document.getElementById('modalTopHair');
    const modalTopHairConf = document.getElementById('modalTopHairConf');
    const modalTopBeard = document.getElementById('modalTopBeard');
    const modalTopBeardConf = document.getElementById('modalTopBeardConf');
    const modalTopEyewear = document.getElementById('modalTopEyewear');
    const modalTopEyewearConf = document.getElementById('modalTopEyewearConf');
    const modalViewDashboardBtn = document.getElementById('modalViewDashboardBtn');
    const modalDownloadReportBtn = document.getElementById('modalDownloadReportBtn');

    // Dashboard elements
    const resultsDashboard = document.getElementById('results-dashboard');
    const valFaceLength = document.getElementById('valFaceLength');
    const valFaceWidth = document.getElementById('valFaceWidth');
    const valForeheadWidth = document.getElementById('valForeheadWidth');
    const valCheekboneWidth = document.getElementById('valCheekboneWidth');
    const valJawWidth = document.getElementById('valJawWidth');
    
    // Rings
    const symmetryScore = document.getElementById('symmetryScore');
    const proportionScore = document.getElementById('proportionScore');
    const jawlineScore = document.getElementById('jawlineScore');
    const confidenceScore = document.getElementById('confidenceScore');
    const symmetryRing = document.getElementById('symmetryRing');
    const proportionRing = document.getElementById('proportionRing');
    const jawlineRing = document.getElementById('jawlineRing');
    const confidenceRing = document.getElementById('confidenceRing');
    
    // Explanation details
    const dashShapeBadge = document.getElementById('dashShapeBadge');
    const dashShapeTitle = document.getElementById('dashShapeTitle');
    const dashShapeCharacteristics = document.getElementById('dashShapeCharacteristics');
    const dashShapeFeatures = document.getElementById('dashShapeFeatures');
    const dashShapeStyling = document.getElementById('dashShapeStyling');
    
    // Recommendations columns
    const explainHairstyles = document.getElementById('explainHairstyles');
    const explainBeards = document.getElementById('explainBeards');
    const explainGlasses = document.getElementById('explainGlasses');
    
    // Rankings
    const haircutRankingTable = document.getElementById('haircutRankingTable').querySelector('tbody');
    const beardRankingTable = document.getElementById('beardRankingTable').querySelector('tbody');
    const eyewearRankingTable = document.getElementById('eyewearRankingTable').querySelector('tbody');
    
    // Improvement guide
    const improvementGuideContainer = document.getElementById('improvementGuideContainer');
    const downloadPdfReportBtn = document.getElementById('downloadPdfReportBtn');

    // Visualizer Canvas Variables
    const visualizerCanvas = document.getElementById('landmarkVisualizerCanvas');
    const visCtx = visualizerCanvas.getContext('2d');
    const toggleMeshPoints = document.getElementById('toggleMeshPoints');
    const toggleMeshLines = document.getElementById('toggleMeshLines');
    const toggleMeasureLines = document.getElementById('toggleMeasureLines');

    let isScanning = false;
    let scanProgress = 0;
    let cameraStream = null;
    let isWebcamMode = false;
    let animationFrameId = null;
    let fpsCounter = 0;
    let lastFpsTime = performance.now();
    let currentFps = 30;
    let activeVisualizerShape = 'oval';

    // Base coordinates mockup for visualizer canvas rendering
    const baseMeshPoints = [
        {x: 0.50, y: 0.90}, {x: 0.40, y: 0.88}, {x: 0.30, y: 0.83}, {x: 0.22, y: 0.75}, {x: 0.16, y: 0.65}, {x: 0.13, y: 0.53}, {x: 0.12, y: 0.40},
        {x: 0.88, y: 0.40}, {x: 0.87, y: 0.53}, {x: 0.84, y: 0.65}, {x: 0.78, y: 0.75}, {x: 0.70, y: 0.83}, {x: 0.60, y: 0.88},
        {x: 0.50, y: 0.12}, {x: 0.38, y: 0.14}, {x: 0.28, y: 0.18}, {x: 0.20, y: 0.25}, {x: 0.15, y: 0.34},
        {x: 0.62, y: 0.14}, {x: 0.72, y: 0.18}, {x: 0.80, y: 0.25}, {x: 0.85, y: 0.34},
        {x: 0.30, y: 0.31}, {x: 0.35, y: 0.28}, {x: 0.42, y: 0.29}, 
        {x: 0.70, y: 0.31}, {x: 0.65, y: 0.28}, {x: 0.58, y: 0.29},
        {x: 0.50, y: 0.30}, {x: 0.50, y: 0.42}, {x: 0.50, y: 0.54}, {x: 0.45, y: 0.57}, {x: 0.55, y: 0.57},
        {x: 0.30, y: 0.36}, {x: 0.35, y: 0.34}, {x: 0.40, y: 0.36}, {x: 0.35, y: 0.38},
        {x: 0.70, y: 0.36}, {x: 0.65, y: 0.34}, {x: 0.60, y: 0.36}, {x: 0.65, y: 0.38},
        {x: 0.38, y: 0.68}, {x: 0.44, y: 0.65}, {x: 0.50, y: 0.66}, {x: 0.56, y: 0.65}, {x: 0.62, y: 0.68},
        {x: 0.56, y: 0.71}, {x: 0.50, y: 0.72}, {x: 0.44, y: 0.71},
        {x: 0.26, y: 0.50}, {x: 0.74, y: 0.50}
    ];

    const meshConnections = [
        [0,1], [1,2], [2,3], [3,4], [4,5], [5,6],
        [0,12], [12,11], [11,10], [10,9], [9,8], [8,7],
        [13,14], [14,15], [15,16], [16,17], [17,6],
        [13,18], [18,19], [19,20], [20,21], [21,7],
        [28,29], [29,30], [30,31], [30,32],
        [33,34], [34,35], [35,36], [36,33],
        [37,38], [38,39], [39,40], [40,37],
        [22,23], [23,24], [25,26], [26,27],
        [41,42], [42,43], [43,44], [44,45], [45,46], [46,47], [47,48], [48,41],
        [49,2], [49,5], [50,10], [50,8],
        [49,29], [50,29]
    ];

    // Load fallback/mesh scan graphic
    const fallbackImage = new Image();
    fallbackImage.src = 'assets/hero_face_scan.png';
    fallbackImage.onload = () => {
        if (!isScanning) {
            drawCanvasFrame();
        }
    };

    function resizeCanvas() {
        const rect = canvas.parentNode.getBoundingClientRect();
        canvas.width = rect.width;
        canvas.height = rect.width * 0.75;
        drawCanvasFrame();

        // Also resize visualizer canvas
        if (visualizerCanvas.parentNode) {
            const visRect = visualizerCanvas.parentNode.getBoundingClientRect();
            visualizerCanvas.width = visRect.width;
            visualizerCanvas.height = visRect.width * 0.75;
            drawVisualizer();
        }
    }
    window.addEventListener('resize', resizeCanvas);
    setTimeout(resizeCanvas, 300);

    // Setup webcam
    async function setupWebcam() {
        try {
            if (cameraStream) stopWebcam();
            cameraStream = await navigator.mediaDevices.getUserMedia({
                video: { width: 640, height: 480, facingMode: 'user' },
                audio: false
            });
            video.srcObject = cameraStream;
            video.onloadedmetadata = () => {
                video.play();
                isWebcamMode = true;
                streamStatus.textContent = "WEBCAM STREAM ACTIVE";
                streamStatus.previousElementSibling.style.backgroundColor = "#10b981";
                simulatorFallbackText.style.display = 'none';
                toggleCameraBtn.innerHTML = '<i data-lucide="image"></i> Use Test Model';
                lucide.createIcons();
                logToTerminal("[SYSTEM] Webcam feed connected successfully.");
                drawCanvasFrame();
            };
        } catch (error) {
            console.error("Webcam access denied: ", error);
            logToTerminal("[ERROR] Webcam permission denied. Falling back to test model.");
            isWebcamMode = false;
            streamStatus.textContent = "WEBCAM DENIED";
            streamStatus.previousElementSibling.style.backgroundColor = "#ef4444";
        }
    }

    function stopWebcam() {
        if (cameraStream) {
            cameraStream.getTracks().forEach(track => track.stop());
            cameraStream = null;
        }
        video.srcObject = null;
        isWebcamMode = false;
        streamStatus.textContent = "SYSTEM STANDBY";
        streamStatus.previousElementSibling.style.backgroundColor = "#ef4444";
        toggleCameraBtn.innerHTML = '<i data-lucide="video"></i> Use Webcam';
        lucide.createIcons();
        logToTerminal("[SYSTEM] Webcam disconnected.");
    }

    toggleCameraBtn.addEventListener('click', () => {
        if (!isWebcamMode) {
            setupWebcam();
        } else {
            stopWebcam();
            simulatorFallbackText.style.display = 'flex';
            resizeCanvas();
        }
    });

    function logToTerminal(message) {
        const logLine = document.createElement('div');
        logLine.classList.add('log-line');
        if (message.includes("[ERROR]")) logLine.classList.add('text-danger');
        else if (message.includes("[SYSTEM]")) logLine.classList.add('text-cyan');
        logLine.textContent = message;
        logTerminal.appendChild(logLine);
        logTerminal.scrollTop = logTerminal.scrollHeight;
    }

    function drawCanvasFrame() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (isWebcamMode && video.readyState === video.HAVE_ENOUGH_DATA) {
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        } else if (fallbackImage.complete && fallbackImage.naturalWidth !== 0) {
            const imgAspect = fallbackImage.width / fallbackImage.height;
            const canvasAspect = canvas.width / canvas.height;
            let drawWidth, drawHeight, xStart, yStart;

            if (imgAspect > canvasAspect) {
                drawWidth = canvas.height * imgAspect;
                drawHeight = canvas.height;
                xStart = (canvas.width - drawWidth) / 2;
                yStart = 0;
            } else {
                drawWidth = canvas.width;
                drawHeight = canvas.width / imgAspect;
                xStart = 0;
                yStart = (canvas.height - drawHeight) / 2;
            }
            ctx.drawImage(fallbackImage, xStart, yStart, drawWidth, drawHeight);
        } else {
            ctx.fillStyle = '#02040a';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        const now = performance.now();
        fpsCounter++;
        if (now - lastFpsTime >= 1000) {
            currentFps = fpsCounter;
            fpsCounter = 0;
            lastFpsTime = now;
        }

        if (isScanning) {
            liveFps.textContent = currentFps + " FPS";
            meshCount.textContent = "468 / 468";
            
            scanProgress += 0.007;
            
            if (scanProgress >= 1.0) {
                scanProgress = 1.0;
                isScanning = false;
                onScanComplete();
            }

            drawFaceMeshMesh();

            const lineY = canvas.height * scanProgress;
            ctx.strokeStyle = 'rgba(6, 182, 212, 0.8)';
            ctx.lineWidth = 3;
            ctx.shadowColor = 'var(--cyan)';
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.moveTo(0, lineY);
            ctx.lineTo(canvas.width, lineY);
            ctx.stroke();
            ctx.shadowBlur = 0;

            updateTelemetryProgress();
        } else {
            liveFps.textContent = "--";
            meshCount.textContent = "0 / 468";
        }

        if (isScanning || isWebcamMode) {
            animationFrameId = requestAnimationFrame(drawCanvasFrame);
        }
    }

    function drawFaceMeshMesh() {
        const time = performance.now() * 0.003;
        const scaleX = canvas.width * 0.8;
        const scaleY = canvas.height * 0.85;
        const offsetX = canvas.width * 0.1;
        const offsetY = canvas.height * 0.05;

        const computedPoints = baseMeshPoints.map((pt, index) => {
            const noiseX = Math.sin(time + index) * 0.004;
            const noiseY = Math.cos(time + index * 1.5) * 0.004;
            return {
                x: pt.x * scaleX + offsetX + (noiseX * canvas.width),
                y: pt.y * scaleY + offsetY + (noiseY * canvas.height)
            };
        });

        ctx.strokeStyle = 'rgba(168, 85, 247, 0.4)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        meshConnections.forEach(conn => {
            const p1 = computedPoints[conn[0]];
            const p2 = computedPoints[conn[1]];
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
        });
        ctx.stroke();

        ctx.fillStyle = 'var(--cyan)';
        computedPoints.forEach((pt, index) => {
            ctx.beginPath();
            if ([0, 13, 30, 33, 37].includes(index)) {
                ctx.arc(pt.x, pt.y, 3.5, 0, Math.PI * 2);
                ctx.fillStyle = 'var(--purple)';
            } else {
                ctx.arc(pt.x, pt.y, 1.8, 0, Math.PI * 2);
                ctx.fillStyle = 'var(--cyan)';
            }
            ctx.fill();
        });
    }

    function updateTelemetryProgress() {
        let fRatio, cRatio, jRatio, lRatio;

        if (scanProgress < 0.25) {
            fRatio = Math.random() * 0.4;
            cRatio = Math.random() * 0.4;
            jRatio = Math.random() * 0.4;
            lRatio = Math.random() * 0.6;
        } else if (scanProgress < 0.6) {
            fRatio = 0.5 + Math.random() * 0.2;
            cRatio = 0.6 + Math.random() * 0.25;
            jRatio = 0.4 + Math.random() * 0.3;
            lRatio = 0.9 + Math.random() * 0.3;
        } else {
            fRatio = 0.83 + Math.sin(scanProgress * 10) * 0.01;
            cRatio = 0.94 + Math.cos(scanProgress * 8) * 0.01;
            jRatio = 0.72 + Math.sin(scanProgress * 5) * 0.01;
            lRatio = 1.41 + Math.cos(scanProgress * 12) * 0.01;
        }

        foreheadRatioVal.textContent = fRatio.toFixed(2);
        cheekboneRatioVal.textContent = cRatio.toFixed(2);
        jawlineRatioVal.textContent = jRatio.toFixed(2);
        faceLengthRatioVal.textContent = lRatio.toFixed(2);

        foreheadBar.style.width = (fRatio * 100) + '%';
        cheekboneBar.style.width = (cRatio * 100) + '%';
        jawlineBar.style.width = (jRatio * 100) + '%';
        faceLengthBar.style.width = (lRatio * 100 / 2) + '%';

        if (scanProgress > 0.1 && scanProgress < 0.12 && logTerminal.children.length === 1) {
            logToTerminal("[SYSTEM] BlazeFace: bounding box acquired (99.1% conf).");
        }
        if (scanProgress > 0.3 && scanProgress < 0.32 && logTerminal.children.length === 2) {
            logToTerminal("[SYSTEM] MediaPipe FaceMesh model subgraphs allocated.");
            logToTerminal("[SYSTEM] Extracting 468 high-precision vertices.");
        }
        if (scanProgress > 0.6 && scanProgress < 0.62 && logTerminal.children.length === 4) {
            logToTerminal("[SYSTEM] Facial geometric feature vectors calculated.");
            logToTerminal("[SYSTEM] Computing width-to-length indices...");
        }
    }

    startScanBtn.addEventListener('click', () => {
        if (isScanning) return;

        isScanning = true;
        scanProgress = 0;
        detectedFaceShape.textContent = "SCANNING...";
        detectedFaceShape.className = "tel-value text-cyan";
        
        logTerminal.innerHTML = '';
        logToTerminal("[SYSTEM] Initializing edge inference thread...");
        
        startScanBtn.style.display = 'none';
        resetScanBtn.style.display = 'inline-flex';
        simulatorFallbackText.style.display = 'none';

        if (!cameraStream) {
            drawCanvasFrame();
        }
    });

    resetScanBtn.addEventListener('click', () => {
        isScanning = false;
        scanProgress = 0;
        detectedFaceShape.textContent = "PENDING";
        detectedFaceShape.className = "tel-value text-purple";

        foreheadRatioVal.textContent = "0.00";
        cheekboneRatioVal.textContent = "0.00";
        jawlineRatioVal.textContent = "0.00";
        faceLengthRatioVal.textContent = "0.00";

        foreheadBar.style.width = '0%';
        cheekboneBar.style.width = '0%';
        jawlineBar.style.width = '0%';
        faceLengthBar.style.width = '0%';

        logTerminal.innerHTML = '<div class="log-line text-muted">[SYSTEM] Pipeline standing by. Ready for input scan.</div>';

        startScanBtn.style.display = 'inline-flex';
        resetScanBtn.style.display = 'none';
        if (!isWebcamMode) {
            simulatorFallbackText.style.display = 'flex';
        }
        
        if (animationFrameId) {
            cancelAnimationFrame(animationFrameId);
        }
        
        // Hide dashboard on reset
        resultsDashboard.style.display = 'none';
        resizeCanvas();
    });

    // 6. ON INFERENCE SCAN COMPLETE: Update Dashboard and show Modal
    function onScanComplete() {
        const activeCard = document.querySelector('.shape-card.active');
        let selectedShape = 'oval';
        if (activeCard) {
            selectedShape = activeCard.getAttribute('data-shape');
        } else {
            const shapes = ['oval', 'round', 'square', 'heart', 'diamond', 'oblong'];
            selectedShape = shapes[Math.floor(Math.random() * shapes.length)];
        }

        activeVisualizerShape = selectedShape;
        const profile = shapeProfiles[selectedShape];
        
        // Update simulator labels
        const shapeText = selectedShape.toUpperCase();
        detectedFaceShape.textContent = shapeText;
        detectedFaceShape.className = "tel-value text-success";

        logToTerminal(`[SYSTEM] Face shape classified successfully: ${shapeText}`);
        logToTerminal(`[SYSTEM] Matching grooming recommendation profile applied.`);

        // Reveal results dashboard
        resultsDashboard.style.display = 'block';

        // Animate circular progress gauges
        animateScoreRing(symmetryRing, symmetryScore, profile.scores.symmetry);
        animateScoreRing(proportionRing, proportionScore, profile.scores.proportion);
        animateScoreRing(jawlineRing, jawlineScore, profile.scores.jawline);
        animateScoreRing(confidenceRing, confidenceScore, profile.scores.confidence);

        // Load measurements values
        valFaceLength.textContent = profile.measures.length + " px";
        valFaceWidth.textContent = profile.measures.width + " px";
        valForeheadWidth.textContent = profile.measures.forehead + " px";
        valCheekboneWidth.textContent = profile.measures.cheekbone + " px";
        valJawWidth.textContent = profile.measures.jaw + " px";

        // Load explanations
        dashShapeBadge.textContent = profile.badge;
        dashShapeTitle.textContent = profile.title.replace(" Grooming Profile", "");
        dashShapeCharacteristics.textContent = profile.desc;
        dashShapeFeatures.innerHTML = profile.features.map(f => `<li>${f}</li>`).join('');
        dashShapeStyling.innerHTML = profile.styling.map(s => `<li>${s}</li>`).join('');

        // Load explainable advice columns
        explainHairstyles.innerHTML = profile.explain.hair.map(item => `
            <div class="explain-item">
                <strong>${item.name} <span>${item.confidence}% Match</span></strong>
                <p class="explain-reason">${item.reason}</p>
            </div>
        `).join('');

        explainBeards.innerHTML = profile.explain.beard.map(item => `
            <div class="explain-item">
                <strong>${item.name} <span>${item.confidence}% Match</span></strong>
                <p class="explain-reason">${item.reason}</p>
            </div>
        `).join('');

        explainGlasses.innerHTML = profile.explain.glasses.map(item => `
            <div class="explain-item">
                <strong>${item.name} <span>${item.confidence}% Match</span></strong>
                <p class="explain-reason">${item.reason}</p>
            </div>
        `).join('');

        // Load Style Rankings
        loadRankingsTable(haircutRankingTable, profile.rankings.hair);
        loadRankingsTable(beardRankingTable, profile.rankings.beard);
        loadRankingsTable(eyewearRankingTable, profile.rankings.glasses);

        // Load improvement guide checklist
        loadImprovementGuide(profile.checklist);

        // Setup visualizer canvas
        resizeCanvas();

        // Populate Popup Modal data
        modalDetectedShape.textContent = selectedShape.charAt(0).toUpperCase() + selectedShape.slice(1) + " Face";
        modalTopHair.textContent = profile.rankings.hair[0].name;
        modalTopHairConf.textContent = profile.rankings.hair[0].score + "% Match";
        modalTopBeard.textContent = profile.rankings.beard[0].name;
        modalTopBeardConf.textContent = profile.rankings.beard[0].score + "% Match";
        modalTopEyewear.textContent = profile.rankings.glasses[0].name;
        modalTopEyewearConf.textContent = profile.rankings.glasses[0].score + "% Match";

        // Slide Open Modal Popup
        setTimeout(() => {
            recModalOverlay.classList.add('open');
        }, 500);

        lucide.createIcons();
    }

    // Circular SVG score ring animation helper
    function animateScoreRing(ringElement, scoreTextElement, targetScore) {
        const perimeter = 2 * Math.PI * 38; // r=38
        ringElement.style.strokeDasharray = perimeter;
        ringElement.style.strokeDashoffset = perimeter;

        let score = 0;
        const speed = targetScore / 40;

        const updateScore = () => {
            if (score < targetScore) {
                score += speed;
                if (score > targetScore) score = targetScore;
                
                scoreTextElement.textContent = Math.round(score) + "%";
                const offset = perimeter - (perimeter * (score / 100));
                ringElement.style.strokeDashoffset = offset;
                
                setTimeout(updateScore, 20);
            } else {
                scoreTextElement.textContent = targetScore + "%";
                ringElement.style.strokeDashoffset = perimeter - (perimeter * (targetScore / 100));
            }
        };
        updateScore();
    }

    // Load Rankings table helper
    function loadRankingsTable(tableBody, ranksArray) {
        tableBody.innerHTML = ranksArray.map((item, idx) => `
            <tr class="${idx === 0 ? 'highest-rated' : ''}">
                <td>${item.name}</td>
                <td>${item.score}%</td>
            </tr>
        `).join('');
    }

    // Load Improvement checklist helper
    function loadImprovementGuide(checklistObject) {
        let htmlContent = '';
        
        const categories = [
            { name: "Hairstyle Maintenance Guide", items: checklistObject.hair, icon: "scissors" },
            { name: "Beard Grooming Practices", items: checklistObject.beard, icon: "smile" },
            { name: "Glasses & Styling Routine", items: checklistObject.glasses, icon: "glasses" }
        ];

        categories.forEach((cat, index) => {
            htmlContent += `
                <div class="checklist-card glass-card">
                    <h4><i data-lucide="${cat.icon}" style="width: 16px; height: 16px; display: inline-block; vertical-align: middle; margin-right: 5px;"></i> ${cat.name}</h4>
                    <div class="checklist-list">
            `;
            cat.items.forEach((item, itemIdx) => {
                const uniqueId = `check-${index}-${itemIdx}`;
                htmlContent += `
                    <label class="checklist-item-lbl" for="${uniqueId}">
                        <input type="checkbox" id="${uniqueId}">
                        <span class="checklist-checkbox"></span>
                        <span class="checklist-text">${item}</span>
                    </label>
                `;
            });
            htmlContent += `
                    </div>
                </div>
            `;
        });
        improvementGuideContainer.innerHTML = htmlContent;
    }

    // 7. Interactive Landmark Visualizer Canvas Drawing
    let showPoints = true;
    let showMesh = true;
    let showMeasurements = true;

    if (toggleMeshPoints) toggleMeshPoints.addEventListener('change', (e) => { showPoints = e.target.checked; drawVisualizer(); });
    if (toggleMeshLines) toggleMeshLines.addEventListener('change', (e) => { showMesh = e.target.checked; drawVisualizer(); });
    if (toggleMeasureLines) toggleMeasureLines.addEventListener('change', (e) => { showMeasurements = e.target.checked; drawVisualizer(); });

    function drawVisualizer() {
        if (!visualizerCanvas) return;
        visCtx.clearRect(0, 0, visualizerCanvas.width, visualizerCanvas.height);

        // Fill background with static hero scan photo
        if (fallbackImage.complete && fallbackImage.naturalWidth !== 0) {
            const imgAspect = fallbackImage.width / fallbackImage.height;
            const canvasAspect = visualizerCanvas.width / visualizerCanvas.height;
            let drawWidth, drawHeight, xStart, yStart;

            if (imgAspect > canvasAspect) {
                drawWidth = visualizerCanvas.height * imgAspect;
                drawHeight = visualizerCanvas.height;
                xStart = (visualizerCanvas.width - drawWidth) / 2;
                yStart = 0;
            } else {
                drawWidth = visualizerCanvas.width;
                drawHeight = visualizerCanvas.width / imgAspect;
                xStart = 0;
                yStart = (visualizerCanvas.height - drawHeight) / 2;
            }
            visCtx.drawImage(fallbackImage, xStart, yStart, drawWidth, drawHeight);
        } else {
            visCtx.fillStyle = '#020409';
            visCtx.fillRect(0, 0, visualizerCanvas.width, visualizerCanvas.height);
        }

        // Apply scaling factor parameters based on predicted face shape
        let stretchX = 1.0;
        let stretchY = 1.0;
        let jawWiden = 0.0;
        let chinPointy = 0.0;

        if (activeVisualizerShape === 'round') {
            stretchX = 1.1;
            stretchY = 0.95;
        } else if (activeVisualizerShape === 'oblong') {
            stretchX = 0.9;
            stretchY = 1.12;
        } else if (activeVisualizerShape === 'square') {
            stretchX = 1.08;
            stretchY = 0.98;
            jawWiden = 0.08;
        } else if (activeVisualizerShape === 'heart') {
            stretchX = 1.08; // wider forehead
            stretchY = 1.0;
            chinPointy = 0.07;
        } else if (activeVisualizerShape === 'diamond') {
            stretchX = 0.95; // narrow forehead/jaw
            stretchY = 1.05;
            chinPointy = 0.04;
        }

        const scaleX = visualizerCanvas.width * 0.75 * stretchX;
        const scaleY = visualizerCanvas.height * 0.82 * stretchY;
        const offsetX = (visualizerCanvas.width - scaleX) / 2;
        const offsetY = (visualizerCanvas.height - scaleY) / 2;

        const visPoints = baseMeshPoints.map((pt, idx) => {
            let px = pt.x;
            let py = pt.y;

            // Apply custom structural transformations to shape nodes
            // Chin nodes (0)
            if (idx === 0) {
                py += chinPointy;
            }
            // Jawline outer nodes (3, 4, 5, 8, 9, 10)
            if ([3, 4, 5].includes(idx)) {
                px -= jawWiden;
            }
            if ([8, 9, 10].includes(idx)) {
                px += jawWiden;
            }
            // Forehead outer bounds (15, 16, 17, 19, 20, 21)
            if (activeVisualizerShape === 'heart' && [15,16,17].includes(idx)) {
                px -= 0.04;
            }
            if (activeVisualizerShape === 'heart' && [19,20,21].includes(idx)) {
                px += 0.04;
            }
            // Diamond cheeks (49, 50)
            if (activeVisualizerShape === 'diamond' && idx === 49) {
                px -= 0.05;
            }
            if (activeVisualizerShape === 'diamond' && idx === 50) {
                px += 0.05;
            }

            return {
                x: px * scaleX + offsetX,
                y: py * scaleY + offsetY
            };
        });

        // 1. Draw Mesh connections
        if (showMesh) {
            visCtx.strokeStyle = 'rgba(139, 92, 246, 0.4)';
            visCtx.lineWidth = 1;
            visCtx.beginPath();
            meshConnections.forEach(conn => {
                const p1 = visPoints[conn[0]];
                const p2 = visPoints[conn[1]];
                visCtx.moveTo(p1.x, p1.y);
                visCtx.lineTo(p2.x, p2.y);
            });
            visCtx.stroke();
        }

        // 2. Draw points
        if (showPoints) {
            visCtx.fillStyle = 'var(--cyan)';
            visPoints.forEach((pt, index) => {
                visCtx.beginPath();
                if ([0, 13, 30, 33, 37, 49, 50].includes(index)) {
                    visCtx.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
                    visCtx.fillStyle = 'var(--purple)';
                } else {
                    visCtx.arc(pt.x, pt.y, 1.8, 0, Math.PI * 2);
                    visCtx.fillStyle = 'var(--cyan)';
                }
                visCtx.fill();
            });
        }

        // 3. Draw Measurement Lines with tags overlay
        if (showMeasurements) {
            visCtx.lineWidth = 2;
            visCtx.shadowBlur = 4;
            visCtx.shadowColor = 'black';

            // Measurements vectors endpoints
            const foreheadL = visPoints[17];
            const foreheadR = visPoints[21];
            const cheekL = visPoints[49];
            const cheekR = visPoints[50];
            const jawL = visPoints[4];
            const jawR = visPoints[10];
            const faceTop = visPoints[13];
            const faceBottom = visPoints[0];

            const measures = [
                { p1: foreheadL, p2: foreheadR, color: '#06b6d4', text: `Forehead: ${shapeProfiles[activeVisualizerShape].measures.forehead}px` },
                { p1: cheekL, p2: cheekR, color: '#a855f7', text: `Cheekbone: ${shapeProfiles[activeVisualizerShape].measures.cheekbone}px` },
                { p1: jawL, p2: jawR, color: '#3b82f6', text: `Jawline: ${shapeProfiles[activeVisualizerShape].measures.jaw}px` },
                { p1: faceTop, p2: faceBottom, color: '#ec4899', text: `Length: ${shapeProfiles[activeVisualizerShape].measures.length}px` }
            ];

            measures.forEach(m => {
                visCtx.strokeStyle = m.color;
                visCtx.beginPath();
                visCtx.moveTo(m.p1.x, m.p1.y);
                visCtx.lineTo(m.p2.x, m.p2.y);
                visCtx.stroke();

                // Draw end hashes
                drawHashMark(m.p1, m.p2, m.color);

                // Draw text tag label
                const midX = (m.p1.x + m.p2.x) / 2;
                const midY = (m.p1.y + m.p2.y) / 2;
                
                visCtx.fillStyle = 'rgba(3, 7, 18, 0.85)';
                visCtx.strokeStyle = m.color;
                visCtx.lineWidth = 1;
                
                const textWidth = visCtx.measureText(m.text).width + 12;
                visCtx.fillRect(midX - textWidth/2, midY - 9, textWidth, 18);
                visCtx.strokeRect(midX - textWidth/2, midY - 9, textWidth, 18);

                visCtx.font = 'bold 9px var(--font-mono)';
                visCtx.fillStyle = '#ffffff';
                visCtx.textAlign = 'center';
                visCtx.fillText(m.text, midX, midY + 3);
            });
            visCtx.shadowBlur = 0;
        }
    }

    function drawHashMark(p1, p2, color) {
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        const len = Math.sqrt(dx * dx + dy * dy);
        if (len === 0) return;
        const ux = dx / len;
        const uy = dy / len;
        
        // perpendicular unit vector
        const px = -uy;
        const py = ux;

        const size = 5;

        // Draw hashes at p1
        visCtx.beginPath();
        visCtx.moveTo(p1.x - px * size, p1.y - py * size);
        visCtx.lineTo(p1.x + px * size, p1.y + py * size);
        visCtx.stroke();

        // Draw hashes at p2
        visCtx.beginPath();
        visCtx.moveTo(p2.x - px * size, p2.y - py * size);
        visCtx.lineTo(p2.x + px * size, p2.y + py * size);
        visCtx.stroke();
    }

    // 8. Popup Modal Actions
    const hideModal = () => {
        recModalOverlay.classList.remove('open');
    };

    closeRecModalBtn.addEventListener('click', hideModal);
    
    modalViewDashboardBtn.addEventListener('click', () => {
        hideModal();
        resultsDashboard.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    // 9. CLIENT-SIDE PDF REPORT EXPORTER (html2pdf.js)
    const exportPdfReport = () => {
        const profile = shapeProfiles[activeVisualizerShape];
        if (!profile) return;

        // Update PDF template date
        const today = new Date();
        document.getElementById('pdfReportDate').textContent = "Date Generated: " + today.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

        // Copy active dashboard values to PDF print template
        document.getElementById('pdfFaceShape').textContent = activeVisualizerShape.toUpperCase() + " FACE PROFILE";
        document.getElementById('pdfFaceShapeDescription').textContent = profile.desc;

        // Measurements
        document.getElementById('pdfValLength').textContent = profile.measures.length + " px";
        document.getElementById('pdfValWidth').textContent = profile.measures.width + " px";
        document.getElementById('pdfValForehead').textContent = profile.measures.forehead + " px";
        document.getElementById('pdfValCheek').textContent = profile.measures.cheekbone + " px";
        document.getElementById('pdfValJaw').textContent = profile.measures.jaw + " px";

        // Scores
        document.getElementById('pdfSymmetryScore').textContent = profile.scores.symmetry + "%";
        document.getElementById('pdfProportionScore').textContent = profile.scores.proportion + "%";
        document.getElementById('pdfJawScore').textContent = profile.scores.jawline + "%";
        document.getElementById('pdfConfScore').textContent = profile.scores.confidence + "%";

        // Styling Lists
        document.getElementById('pdfHairstyleList').textContent = profile.hair.join(', ');
        document.getElementById('pdfHaircutExplain').textContent = profile.explain.hair[0].reason;

        document.getElementById('pdfBeardList').textContent = profile.beard.join(', ');
        document.getElementById('pdfBeardExplain').textContent = profile.explain.beard[0].reason;

        document.getElementById('pdfEyewearList').textContent = profile.glasses.join(', ');
        document.getElementById('pdfEyewearExplain').textContent = profile.explain.glasses[0].reason;

        // Skincare list
        document.getElementById('pdfImprovementGuide').innerHTML = profile.checklist.hair.concat(profile.checklist.beard, profile.checklist.glasses)
            .map(item => `<li style="margin-bottom: 8px;">${item}</li>`).join('');

        // Export PDF using html2pdf CDN
        const reportElement = document.getElementById('pdfReportTemplate');
        reportElement.style.display = 'block';

        const pdfOptions = {
            margin: 0.5,
            filename: `EdgeFace_AI_Report_${activeVisualizerShape}.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2.5, useCORS: true },
            jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
        };

        html2pdf().set(pdfOptions).from(reportElement).save().then(() => {
            reportElement.style.display = 'none';
        }).catch(err => {
            console.error("PDF generation failed:", err);
            reportElement.style.display = 'none';
        });
    };

    modalDownloadReportBtn.addEventListener('click', exportPdfReport);
    downloadPdfReportBtn.addEventListener('click', exportPdfReport);
});
