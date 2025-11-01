document.addEventListener('DOMContentLoaded', () => {
    const orderContainer = document.getElementById('order');
    const scoreDisplay = document.getElementById('score');
    const collectionBasket = document.getElementById('collection-basket');
    const conveyor = document.getElementById('bottom-area');
    const gameContainer = document.getElementById('game-container');

    let score = 0;
    let level = 1;
    let collectedItems = 0;
    let currentOrder = [];

    // 關卡邏輯：正確順序與當前進度
    const correctOrder = ['burger','lettece','tomato'];
    let currentStep = 0;

    const shapes = ['circle', 'square', 'triangle'];
    const colors = {
        'red': '#FF0000',
        'blue': '#0000FF',
        'yellow': '#FFFF00'
    }

    // 關卡專用：綁定正確食材點擊
    function bindCorrectIngredient(img, type) {
        img.style.cursor = 'pointer';
        img.addEventListener('click', () => {
            if (correctOrder[currentStep] === type) {
                // 正確！
                img.remove();
                // 點亮對應 tick
                if (window.tickImgs[currentStep]) {
                    window.tickImgs[currentStep].style.opacity = '1';
                }
                currentStep++;
                if (currentStep === 3) {
                    // 過關
                    stopIngredientStream();
                    setTimeout(() => alert('關卡完成！'), 200);
                }
            } else {
                // 錯誤回饋（可擴充）
                img.style.filter = 'sepia(1)';
                setTimeout(() => img.style.filter = '', 300);
            }
        });
    }


    const colorNames = Object.keys(colors);

    function getRandomShape() {
        return shapes[Math.floor(Math.random() * shapes.length)];
    }

    function getRandomColorName() {
        return colorNames[Math.floor(Math.random() * colorNames.length)];
    }

    function generateNewOrder() {
        orderContainer.innerHTML = '';
        currentOrder = [];
        collectedItems = 0;
        const orderSize = level === 1 ? 2 : 3;

        for (let i = 0; i < orderSize; i++) {
            let shape, colorName;
            do {
                shape = getRandomShape();
                colorName = getRandomColorName();
            } while (currentOrder.some(item => item.shape === shape && item.color === colorName));
            
            currentOrder.push({ shape, color: colorName });

            const orderItem = document.createElement('div');
            orderItem.classList.add('item', shape);
            if (shape === 'triangle') {
                orderItem.style.borderBottomColor = colors[colorName];
            } else {
                orderItem.style.backgroundColor = colors[colorName];
            }
            orderContainer.appendChild(orderItem);
        }
    }

    function spawnConveyorItem() {
        const isTarget = Math.random() < 0.4;
        let shape, colorName;

        if (isTarget && currentOrder.length > 0) {
            const targetItem = currentOrder[Math.floor(Math.random() * currentOrder.length)];
            shape = targetItem.shape;
            colorName = targetItem.color;
        } else {
            shape = getRandomShape();
            colorName = getRandomColorName();
            if (level === 3) {
                const extraShapes = ['star'];
                const extraColors = {'green': '#008000'};
                if (Math.random() < 0.2) {
                    shape = extraShapes[Math.floor(Math.random() * extraShapes.length)];
                }
                if (Math.random() < 0.2) {
                    const extraColorNames = Object.keys(extraColors);
                    colorName = extraColorNames[Math.floor(Math.random() * extraColorNames.length)];
                }
            }
        }

        const item = document.createElement('div');
        item.classList.add('item', shape);
        item.dataset.shape = shape;
        item.dataset.color = colorName;
        if (shape === 'triangle') {
            item.style.borderBottomColor = colors[colorName] || '#008000';
        } else if (shape === 'star') {
            item.style.color = colors[colorName] || '#008000';
        } else {
            item.style.backgroundColor = colors[colorName] || '#008000';
        }

        item.style.top = `${Math.random() * (conveyor.clientHeight - 50)}px`;
        item.style.right = '-50px';
        conveyor.appendChild(item);

        let speed = 100;
        if (level === 2) speed = 150;
        if (level === 3) speed = 200;

        let position = -50;
        const interval = setInterval(() => {
            position += speed / 100;
            item.style.right = `${position}px`;
            if (position > conveyor.clientWidth) {
                clearInterval(interval);
                item.remove();
            }
        }, 10);

        makeDraggable(item);
    }

    function makeDraggable(element) {
        let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
        element.onmousedown = dragMouseDown;

        function dragMouseDown(e) {
            e = e || window.event;
            e.preventDefault();
            pos3 = e.clientX;
            pos4 = e.clientY;
            document.onmouseup = closeDragElement;
            document.onmousemove = elementDrag;
        }

        function elementDrag(e) {
            e = e || window.event;
            e.preventDefault();
            pos1 = pos3 - e.clientX;
            pos2 = pos4 - e.clientY;
            pos3 = e.clientX;
            pos4 = e.clientY;
            element.style.top = (element.offsetTop - pos2) + "px";
            element.style.left = (element.offsetLeft - pos1) + "px";
        }

        function closeDragElement() {
            document.onmouseup = null;
            document.onmousemove = null;

            const basketRect = collectionBasket.getBoundingClientRect();
            const elementRect = element.getBoundingClientRect();

            if (
                elementRect.left < basketRect.right &&
                elementRect.right > basketRect.left &&
                elementRect.top < basketRect.bottom &&
                elementRect.bottom > basketRect.top
            ) {
                checkItem(element);
            }
        }
    }

    function checkItem(item) {
        const shape = item.dataset.shape;
        const color = item.dataset.color;

        const isCorrect = currentOrder.some(orderItem => orderItem.shape === shape && orderItem.color === color);

        if (isCorrect) {
            collectedItems++;
            item.remove();
            checkOrderCompletion();
        } else {
            item.remove();
            // Optional: error feedback
            collectionBasket.style.borderColor = 'red';
            setTimeout(() => {
                collectionBasket.style.borderColor = 'black';
            }, 500);
        }
    }

    function checkOrderCompletion() {
        if (collectedItems === currentOrder.length) {
            score += 10;
            scoreDisplay.textContent = `分數: ${score}`;
            updateLevel();
            setTimeout(() => {
                alert('訂單完成!');
                generateNewOrder();
            }, 500);
        }
    }

    function updateLevel() {
        if (score >= 100 && level < 3) {
            level = 3;
        } else if (score >= 50 && level < 2) {
            level = 2;
        }
    }

    function gameLoop() {
        spawnConveyorItem();
        setInterval(spawnConveyorItem, 1500);
    }

    // 座標顯示工具（可按 D 開關）
    const coordOverlay = document.createElement('div');
    coordOverlay.id = 'coord-overlay';
    coordOverlay.style.position = 'fixed';
    coordOverlay.style.top = '8px';
    coordOverlay.style.right = '8px';
    coordOverlay.style.padding = '6px 8px';
    coordOverlay.style.background = 'rgba(0,0,0,0.6)';
    coordOverlay.style.color = '#fff';
    coordOverlay.style.fontSize = '12px';
    coordOverlay.style.borderRadius = '4px';
    coordOverlay.style.zIndex = '9999';
    coordOverlay.style.pointerEvents = 'none';
    coordOverlay.textContent = 'x: -, y: -';
    document.body.appendChild(coordOverlay);

    function getRelativeXY(e) {
        const rect = gameContainer.getBoundingClientRect();
        return { x: Math.round(e.clientX - rect.left), y: Math.round(e.clientY - rect.top) };
    }

    let debugEnabled = true;
    window.addEventListener('keydown', (e) => {
        if (e.key.toLowerCase() === 'd') {
            debugEnabled = !debugEnabled;
            coordOverlay.style.display = debugEnabled ? 'block' : 'none';
        }
    });

    gameContainer.addEventListener('mousemove', (e) => {
        if (!debugEnabled) return;
        const { x, y } = getRelativeXY(e);
        coordOverlay.textContent = `x: ${x}, y: ${y}`;
    });

    gameContainer.addEventListener('click', (e) => {
        const { x, y } = getRelativeXY(e);
        console.log(`Click at x:${x}, y:${y}`);
    });

    const placementMode = true;

    function addCustomer() {
        const img = new Image();
        img.src = 'Customer.png';
        img.style.position = 'absolute';
        img.style.height = '300px';
        img.style.width = 'auto';
        img.style.left = '120px';
        img.style.top = '220px';
        img.style.zIndex = '10';
        gameContainer.appendChild(img);
    }

    function addBurger() {
        const mv = document.createElement('model-viewer');
        mv.src = 'burger-cheese.glb';
        mv.style.position = 'absolute';
        mv.style.left = '500px';
        mv.style.top = '715px';
        mv.style.width = '200px';
        mv.style.height = '200px';
        mv.setAttribute('camera-controls', '');
        mv.setAttribute('auto-rotate', '');
        mv.setAttribute('shadow-intensity', '0.5');
        gameContainer.appendChild(mv);
    }

    function addOrderImage() {
        const img = new Image();
        img.src = '1st order.png';
        img.style.position = 'absolute';
        img.style.left = '500px';
        img.style.top = '200px';
        img.style.height = '150px';
        img.style.width = 'auto';
        img.style.zIndex = '12';
        gameContainer.appendChild(img);
    }

    function addBurgerPng() {
        const img = new Image();
        img.src = 'burger.png';
        img.style.position = 'absolute';
        img.style.height = '100px';
        img.style.width = 'auto';
        img.style.zIndex = '12';
        img.onload = () => {
            const h = img.getBoundingClientRect().height || img.height || 100;
            const top = 710 - h; // 保持圖片底部在 y=710
            img.style.top = `${top}px`;

            const startLeft = gameContainer.clientWidth + 10; // 從右側邊界外開始
            img.style.left = `${startLeft}px`;

            const speed = 120; // 像素/秒
            const intervalMs = 1000 / 60; // 60 FPS
            const timer = setInterval(() => {
                const currentLeft = parseFloat(img.style.left) || 0;
                const nextLeft = currentLeft - (speed * intervalMs / 1000);
                img.style.left = `${nextLeft}px`;

                const width = img.getBoundingClientRect().width || img.width || 100;
                if (nextLeft + width <= 0) { // 完全離開畫面就移除
                    clearInterval(timer);
                    img.remove();
                }
            }, intervalMs);
        };
        gameContainer.appendChild(img);
        // 只在「正確順序當前步驟」綁定點擊事件
        if (correctOrder[currentStep] === 'burger') {
            bindCorrectIngredient(img, 'burger');
        }
        window.lastIngredientEl = img;
    }

    function addLettecePng() {
        const img = new Image();
        img.src = 'lettece.png';
        img.style.position = 'absolute';
        img.style.height = '100px';
        img.style.width = 'auto';
        img.style.zIndex = '12';
        img.onload = () => {
            const h = img.getBoundingClientRect().height || img.height || 100;
            const top = 710 - h; // 保持圖片底部在 y=710
            img.style.top = `${top}px`;

            const startLeft = gameContainer.clientWidth + 10 + 250; // 與 burger 相隔 250px（原200）
            img.style.left = `${startLeft}px`;

            const speed = 120; // 像素/秒
            const intervalMs = 1000 / 60;
            const timer = setInterval(() => {
                const currentLeft = parseFloat(img.style.left) || 0;
                const nextLeft = currentLeft - (speed * intervalMs / 1000);
                img.style.left = `${nextLeft}px`;

                const width = img.getBoundingClientRect().width || img.width || 100;
                if (nextLeft + width <= 0) {
                    clearInterval(timer);
                    img.remove();
                }
            }, intervalMs);
        };
        gameContainer.appendChild(img);
        if (correctOrder[currentStep] === 'lettece') {
            bindCorrectIngredient(img, 'lettece');
        }
        window.lastIngredientEl = img;
    }

    function addOnionPng() {
        const img = new Image();
        img.src = 'onion.png';
        img.style.position = 'absolute';
        img.style.height = '100px';
        img.style.width = 'auto';
        img.style.zIndex = '12';
        img.onload = () => {
            const h = img.getBoundingClientRect().height || img.height || 100;
            const top = 710 - h; // 保持圖片底部在 y=710
            img.style.top = `${top}px`;

            const startLeft = gameContainer.clientWidth + 10 + 500; // 與 burger 相隔 500px（原400）
            img.style.left = `${startLeft}px`;

            const speed = 120; // 像素/秒
            const intervalMs = 1000 / 60;
            const timer = setInterval(() => {
                const currentLeft = parseFloat(img.style.left) || 0;
                const nextLeft = currentLeft - (speed * intervalMs / 1000);
                img.style.left = `${nextLeft}px`;

                const width = img.getBoundingClientRect().width || img.width || 100;
                if (nextLeft + width <= 0) {
                    clearInterval(timer);
                    img.remove();
                }
            }, intervalMs);
        };
        gameContainer.appendChild(img);
        if (correctOrder[currentStep] === 'onion') {
            bindCorrectIngredient(img, 'onion');
        }
        window.lastIngredientEl = img;
    }

    // 新增 tomato，條件同前：h=100, w=auto, 底部 y=710，速度 120，自右向左
    function addTicks() {
        const positions = [
            { x: 380, y: 36 },
            { x: 590, y: 36 },
            { x: 800, y: 36 }
        ];
        window.tickImgs = [];
        positions.forEach(pos => {
            const img = new Image();
            img.src = 'tick.png';
            img.style.position = 'absolute';
            img.style.height = '110px';
            img.style.width = 'auto';
            img.style.left = `${pos.x}px`;
            img.style.top  = `${pos.y}px`;
            img.style.zIndex = '15';
            img.style.opacity = '0.2';
            gameContainer.appendChild(img);
            window.tickImgs.push(img);
        });
    }

    function addTomatoPng() {
        const img = new Image();
        img.src = 'tomato.png';
        img.style.position = 'absolute';
        img.style.height = '100px';
        img.style.width = 'auto';
        img.style.zIndex = '12';
        img.onload = () => {
            const h = img.getBoundingClientRect().height || img.height || 100;
            const top = 710 - h;
            img.style.top = `${top}px`;

            const startLeft = gameContainer.clientWidth + 10 + 750; // 與 burger 相隔 750px（依序+250）
            img.style.left = `${startLeft}px`;

            const speed = 120; // 像素/秒
            const intervalMs = 1000 / 60;
            const timer = setInterval(() => {
                const currentLeft = parseFloat(img.style.left) || 0;
                const nextLeft = currentLeft - (speed * intervalMs / 1000);
                img.style.left = `${nextLeft}px`;

                const width = img.getBoundingClientRect().width || img.width || 100;
                if (nextLeft + width <= 0) {
                    clearInterval(timer);
                    img.remove();
                }
            }, intervalMs);
        };
        gameContainer.appendChild(img);
        if (correctOrder[currentStep] === 'tomato') {
            bindCorrectIngredient(img, 'tomato');
        }
        window.lastIngredientEl = img;
    }

    // 位置驅動生成：以 requestAnimationFrame 監測上一張食材右緣，間距 ≥ 250px 才生成下一張
    function runIngredientStream() {
        const types = ['burger', 'lettece', 'onion', 'tomato'];
        let index = 0;
        const spacingPx = 250;

        function checkAndSpawn() {
            const lastEl = window.lastIngredientEl;
            if (lastEl) {
                const containerRect = gameContainer.getBoundingClientRect();
                const lastRect = lastEl.getBoundingClientRect();
                const gap = containerRect.right - (lastRect.left + lastRect.width);
                if (gap < spacingPx) {
                    // 距離不足，下一幀再檢查
                    window.ingredientStreamRAF = requestAnimationFrame(checkAndSpawn);
                    return;
                }
            }
            // 距離足夠，生成下一張
            const type = types[index % types.length];
            if (type === 'burger') addBurgerPng();
            else if (type === 'lettece') addLettecePng();
            else if (type === 'onion') addOnionPng();
            else addTomatoPng();
            index++;
            // 繼續監測
            window.ingredientStreamRAF = requestAnimationFrame(checkAndSpawn);
        }

        // 啟動監測循環
        window.ingredientStreamRAF = requestAnimationFrame(checkAndSpawn);
    }

    // 停止串流（切換模式或離開頁面時呼叫）
    function stopIngredientStream() {
        if (window.ingredientStreamTimer) {
            clearInterval(window.ingredientStreamTimer);
            window.ingredientStreamTimer = null;
        }
        if (window.ingredientStreamRAF) {
            cancelAnimationFrame(window.ingredientStreamRAF);
            window.ingredientStreamRAF = null;
        }
    }

    if (placementMode) {
        orderContainer.innerHTML = '';
        conveyor.innerHTML = '';
        addCustomer();
        addBurger();
        addOrderImage();
        addBurgerPng();
        addLettecePng();
        addOnionPng();
        addTomatoPng();
        addTicks(); // 加入三張勾勾圖示
        stopIngredientStream(); // 先確保舊 timer/RAF 已停止
        runIngredientStream();
    } else {
        stopIngredientStream(); // 統一停止串流
        generateNewOrder();
        gameLoop();
    }
});