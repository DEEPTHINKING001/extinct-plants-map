// script.js
let carouselInterval = null;

async function initMap() {
  try {
    // 1. 加载植物数据
    const plantData = await fetch('./CNEP.json').then(r => r.json());
    console.log('✅ plantData 加载成功:', plantData);

    // 2. 加载 SVG
    const response = await fetch('./visocn.svg');
    const svgText = await response.text();

    // 3. 解析 SVG
    const parser = new DOMParser();
    const svgDoc = parser.parseFromString(svgText, 'image/svg+xml');
    const svgElement = svgDoc.querySelector('svg');

    if (!svgElement) throw new Error('SVG 解析失败');

    // 4. 查找所有包含 <title> 和 <path> 的 <g> 组
    const provinceGroups = [];
    const allGroups = svgDoc.querySelectorAll('g');
    allGroups.forEach(group => {
      const title = group.querySelector('title');
      const path = group.querySelector('path');
      if (title && path) {
        provinceGroups.push(group);
      }
    });

    console.log(`✅ 识别到 ${provinceGroups.length} 个省份`);

    // 5. 插入 SVG
    const mapContainer = document.getElementById('china-map');
    mapContainer.innerHTML = ''; // 清空
    mapContainer.appendChild(svgElement);

    // 6. 强制设置尺寸
    svgElement.style.width = '100%';
    svgElement.style.height = '100%';
    svgElement.style.display = 'block';

    // 👇 关键：移除所有 transform，防止 Visio 偏移
    svgElement.removeAttribute('transform');
    const allGroupsInDoc = svgDoc.querySelectorAll('g');
    allGroupsInDoc.forEach(g => g.removeAttribute('transform'));

    // 7. 获取右侧图片元素
    const currentImage = document.getElementById('current-image');
    const noData = document.getElementById('no-data');

    let imageList = [];
    let currentIndex = 0;

    function clearCarousel() {
      if (carouselInterval) {
        clearInterval(carouselInterval);
        carouselInterval = null;
      }
    }

    function showCurrentImage() {
      if (imageList.length === 0) return;
      currentImage.src = imageList[currentIndex];
      currentImage.classList.remove('show');
      setTimeout(() => {
        currentImage.classList.add('show');
      }, 50);
    }

    function startCarousel() {
      clearCarousel();
      if (imageList.length <= 1) return;
      carouselInterval = setInterval(() => {
        currentIndex = (currentIndex + 1) % imageList.length;
        showCurrentImage();
      }, 3000);
    }

    // 8. 遍历每个省份
    provinceGroups.forEach(group => {
      const titleElem = group.querySelector('title');
      const code = titleElem.textContent.trim();
      const path = group.querySelector('path');
      if (!path) return;

      // 设置样式
      path.style.fill = '#6f9c76';
      path.style.stroke = '#ffffff';
      path.style.strokeWidth = '0.5';
      path.style.cursor = 'pointer';
      path.style.transition = 'fill 0.3s ease';

      // 悬停事件
      path.addEventListener('mouseenter', () => {
        // 高亮
        path.style.fill = '#ff3b30';

        // 清除上一轮
        clearCarousel();
        imageList = [];
        currentIndex = 0;

        const images = plantData[code] || [];

        currentImage.classList.remove('show');
        currentImage.src = '';
        noData.style.display = 'none';

        if (images.length === 0) {
          noData.style.display = 'block';
          return;
        }

        imageList = images.map(filename => `./images/${filename}`);
        showCurrentImage();
        startCarousel();
      });

      // 移出事件
      path.addEventListener('mouseleave', () => {
        path.style.fill = '#6f9c76';
        clearCarousel();
      });
    });

    console.log('🎉 地图初始化完成！');
  } catch (err) {
    console.error('❌ 脚本错误:', err);
    document.getElementById('china-map').innerHTML = `
      <p style="color:red; font-family:Consolas; line-height:1.5; padding:20px;">
        加载失败！请检查：<br>
        1. 是否使用 Live Server 打开？<br>
        2. 文件名是否正确？<br>
        3. CNEP.json 和 visocn.svg 是否存在？<br>
        4. images/ 文件夹中是否有对应图片？
      </p>
    `;
  }
}

// 启动
initMap();