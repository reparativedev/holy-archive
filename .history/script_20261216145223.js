
    <script>
        const OPEN_HAND = "assets/emoji_hand_1.png";
        const CLOSED_HAND = "assets/emoji_hand_2.png";

        const archive = document.querySelector(".archive");
        const hand = document.querySelector(".hand-front");
        const handBack = document.querySelector(".hand-back");
        new Image().src = CLOSED_HAND;  

        let topZ = 1;     
        let held = null;  

        function overCard(card, copy) {
            const a = card.getBoundingClientRect();
            const b = copy.getBoundingClientRect();
            const x = (a.left + a.width / 2) - (b.left + b.width / 2);
            const y = (a.top + a.height / 2) - (b.top + b.height / 2);
            const size = card.offsetWidth / copy.offsetWidth;
            return { x, y, rx: 0, ry: 0, rz: parseFloat(card.style.rotate), size };
        }

        const flight = { duration: 250, easing: "ease-in-out" };
        const TILT = 25;  

        function path(card, copy) {
            const start = overCard(card, copy);
            const lean = () => (Math.random() * 2 - 1) * TILT;
            const middle = {
                x: start.x / 2,
                y: start.y / 2,
                size: (start.size + 1) / 2
            };
            const end = { x: 0, y: 0, rx: 0, ry: 0, rz: 0, size: 1 };

            return [start, middle, end].map(p => ({
                transform: `perspective(800px) translate(${p.x}px, ${p.y}px) ` +
                    `rotateX(${p.rx}deg) rotateY(${p.ry}deg) rotateZ(${p.rz}deg) scale(${p.size})`
            }));
        }

        function pickUp(card) {
            if (!card.naturalWidth) return;   
            putDown();                      

            const copy = document.createElement("img");
            copy.src = card.src;
            copy.alt = card.alt;
            copy.width = card.naturalWidth;  
            copy.height = card.naturalHeight;
            copy.className = "held-card";
            copy.style.setProperty("--ratio", card.naturalWidth / card.naturalHeight);

            document.body.appendChild(copy);
            copy.animate(path(card, copy), flight);

            card.style.visibility = "hidden";
            held = { card, copy };
            hand.src = CLOSED_HAND;
            handBack.hidden = false;
        }

        function putDown() {
            if (!held) return;
            const { card, copy } = held;
            held = null;
            hand.src = OPEN_HAND;
            handBack.hidden = true;

            copy.getAnimations().forEach(animation => animation.cancel());
            const back = copy.animate(path(card, copy).reverse(), { ...flight, fill: "forwards" });
            back.onfinish = () => {
                copy.remove();
                card.style.visibility = "";
                card.style.zIndex = ++topZ;   
            };
        }

        function flip(card) {
            if (!card.naturalWidth || card.dataset.flipping) return;
            card.dataset.flipping = "true";
            card.style.height = `${card.offsetHeight}px`;  

            const turn = deg => `perspective(800px) rotateY(${deg}deg) scale(${deg ? 1.08 : 1})`;
            const half = { duration: 160 };
            const away = card.animate([{ transform: turn(0) }, { transform: turn(90) }],
                { ...half, easing: "ease-in", fill: "forwards" });

            away.onfinish = () => {
                const showingBack = card.dataset.side === "rw";
                card.dataset.side = showingBack ? "e" : "rw";
                card.src = showingBack ? card.dataset.front : card.dataset.back;
                card.alt = showingBack ? "Emoji tarot card" : "Rider-Waite tarot card";

                const toward = card.animate([{ transform: turn(-90) }, { transform: turn(0) }],
                    { ...half, easing: "ease-out" });
                away.cancel();
                toward.onfinish = () => delete card.dataset.flipping;
            };
        }

        function makeDraggable(card) {
            let startX, startY, originX, originY, moved;
            card.draggable = false;

            card.addEventListener("pointerdown", e => {
                if (e.button !== 0) return;
                card.setPointerCapture(e.pointerId);
                startX = e.clientX;
                startY = e.clientY;
                originX = card.offsetLeft;
                originY = card.offsetTop;
                moved = false;
                card.style.zIndex = ++topZ;
            });

            card.addEventListener("pointermove", e => {
                if (!card.hasPointerCapture(e.pointerId)) return;
                const dx = e.clientX - startX;
                const dy = e.clientY - startY;
                if (Math.hypot(dx, dy) > 5) moved = true;
                if (moved) {
                    card.style.left = `${originX + dx}px`;
                    card.style.top = `${originY + dy}px`;
                }
            });

            card.addEventListener("pointerup", e => {
                if (!card.hasPointerCapture(e.pointerId) || moved) return;
                if (card.dataset.back) flip(card);
                else pickUp(card);
            });
        }

        const shuffle = list => {
            for (let i = list.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [list[i], list[j]] = [list[j], list[i]];
            }
            return list;
        };

        // each name has an emoji front (tarot_e) and a Rider-Waite back (tarot_rw)
        const TAROT = ["death", "emp", "fool", "hp", "magic", "wheel"];
        const front = name => `tarot_e/${name}_e.jpeg`;
        const back = name => `tarot_rw/${name}_rw.jpg`;
        TAROT.forEach(name => new Image().src = back(name));   // load early so flips don't blink

        // repeat the tarot designs until they make up 30% of the table
        const reviews = pics.filter(file => file.startsWith("pics/"));
        const designs = shuffle(TAROT.map(name => ({ name })));
        const tarotTotal = Math.round(reviews.length * 3 / 7);
        const tarot = Array.from({ length: tarotTotal }, (_, i) => designs[i % designs.length]);
        const deck = shuffle([...reviews, ...tarot]);

        // SPREAD: bigger cells = more space between cards
        const CELL_W = 150;
        const CELL_H = 130;
        const EDGE = 0;
        const columns = Math.ceil(Math.sqrt(deck.length));
        const rows = Math.ceil(deck.length / columns);
        archive.style.width = `${columns * CELL_W + EDGE * 2}px`;
        archive.style.height = `${rows * CELL_H + EDGE * 2}px`;

        const random = range => (Math.random() * 2 - 1) * range;   

        deck.forEach((file, i) => {
            const img = document.createElement("img");
            img.loading = "lazy";     
            img.decoding = "async";   
            img.className = "card";
            if (file.name) {                      
                img.classList.add("tarot");
                img.dataset.front = front(file.name);
                img.dataset.back = back(file.name);
                img.src = img.dataset.front;
                img.alt = "Emoji tarot card";
            } else {                             
                img.src = file;
                img.alt = "App Store review screenshot";
            }

            img.style.left = `${EDGE + (i % columns) * CELL_W + random(70)}px`;
            img.style.top = `${EDGE + Math.floor(i / columns) * CELL_H + random(60)}px`;

            const tilt = Math.random() < 0.15 ? random(18) : random(4);
            img.style.rotate = `${tilt}deg`;

            makeDraggable(img);
            archive.appendChild(img);
        });

        document.getElementById("count").textContent = reviews.length;

        function goToCenter(behavior) {
            window.scrollTo({
                left: (archive.offsetWidth - window.innerWidth) / 2,
                top: (archive.offsetHeight - window.innerHeight) / 2,
                behavior
            });
        }

        history.scrollRestoration = "manual";
        goToCenter("instant");

       
        let pan = null;        
        let panned = false;   
        let travel = 0;

        document.addEventListener("pointerdown", e => {
            panned = false;
            if (e.pointerType !== "mouse" || e.button !== 0) return;
            if (e.target.closest(".card, .held-card")) return;
            if (e.clientX >= document.documentElement.clientWidth) return;    
            if (e.clientY >= document.documentElement.clientHeight) return;
            e.preventDefault();                  
            pan = { x: e.clientX, y: e.clientY };
            travel = 0;
        });

        document.addEventListener("pointermove", e => {
            if (!pan) return;
            const dx = e.clientX - pan.x;
            const dy = e.clientY - pan.y;
            travel += Math.hypot(dx, dy);
            if (travel > 5) {
                panned = true;
                document.body.classList.add("panning");
            }
            window.scrollBy(-dx, -dy);            
            pan = { x: e.clientX, y: e.clientY };
        });

        function endPan() {
            pan = null;
            document.body.classList.remove("panning");
        }
        document.addEventListener("pointerup", endPan);
        document.addEventListener("pointercancel", endPan);
        window.addEventListener("blur", endPan);

        document.addEventListener("click", e => {
            if (!panned && !e.target.closest(".card, .held-card")) putDown();
        });

        document.addEventListener("keydown", e => {
            if (e.key === "Escape") putDown();
        });

        const trigger = document.querySelector(".trigger-1");
        const popUp = document.querySelector(".pop-up");
        
        const trigger2 = document.querySelector(".trigger-2");
        const popUp2 = document.querySelector(".pop-up-2");

        trigger.addEventListener("click", () => {
            trigger.classList.toggle("open");
            popUp.classList.toggle("open");

        });

        trigger2.addEventListener("click", () => {
            trigger2.classList.toggle("open");
            popUp2.classList.toggle("open");
        });
    </script>
</body>
</html>