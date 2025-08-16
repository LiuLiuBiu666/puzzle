// server.js
const express = require('express');
const path = require('path');
const app = express();
const port = 3000;

// Phục vụ file tĩnh
app.use(express.static('public'));

// Route chính
app.get('/', (req, res) => {
  res.send(`
<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Trò chơi xếp hình</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            display: flex;
            flex-direction: column;
            align-items: center;
            padding: 20px;
            background-color: #f0f0f0;
        }
        
        h1 {
            color: #333;
            margin-bottom: 20px;
        }
        
        .game-container {
            background: white;
            border-radius: 10px;
            padding: 20px;
            box-shadow: 0 4px 8px rgba(0,0,0,0.1);
        }
        
        .puzzle-board {
            display: grid;
            grid-template-columns: repeat(3, 100px);
            grid-template-rows: repeat(3, 100px);
            gap: 2px;
            margin: 20px 0;
            border: 2px solid #333;
        }
        
        .puzzle-piece {
            width: 100px;
            height: 100px;
            background: linear-gradient(45deg, #4CAF50, #45a049);
            border: 1px solid #333;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 24px;
            font-weight: bold;
            color: white;
            cursor: pointer;
            transition: all 0.3s ease;
        }
        
        .puzzle-piece:hover {
            transform: scale(1.05);
            box-shadow: 0 4px 8px rgba(0,0,0,0.2);
        }
        
        .empty {
            background: #ddd;
            cursor: default;
        }
        
        .empty:hover {
            transform: none;
            box-shadow: none;
        }
        
        .controls {
            display: flex;
            gap: 10px;
            margin: 20px 0;
        }
        
        button {
            padding: 10px 20px;
            font-size: 16px;
            background: #2196F3;
            color: white;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            transition: background 0.3s;
        }
        
        button:hover {
            background: #1976D2;
        }
        
        .status {
            font-size: 18px;
            margin: 10px 0;
            padding: 10px;
            border-radius: 5px;
        }
        
        .win {
            background: #4CAF50;
            color: white;
        }
        
        .playing {
            background: #FFC107;
            color: black;
        }
    </style>
</head>
<body>
    <h1>🧩 Trò chơi xếp hình 3x3</h1>
    
    <div class="game-container">
        <div class="controls">
            <button onclick="shufflePuzzle()">Xáo trộn</button>
            <button onclick="resetPuzzle()">Làm mới</button>
        </div>
        
        <div class="status" id="status" class="playing">
            Hãy xếp các số theo thứ tự từ 1 đến 8!
        </div>
        
        <div class="puzzle-board" id="puzzleBoard">
            <!-- Các ô xếp hình sẽ được tạo bằng JavaScript -->
        </div>
        
        <div>
            <p><strong>Cách chơi:</strong></p>
            <p>• Click vào các ô số để di chuyển vào ô trống</p>
            <p>• Mục tiêu: Xếp các số từ 1-8 theo thứ tự, ô trống ở cuối</p>
        </div>
    </div>

    <script>
        let puzzle = [1, 2, 3, 4, 5, 6, 7, 8, 0]; // 0 đại diện cho ô trống
        let moves = 0;
        
        function createBoard() {
            const board = document.getElementById('puzzleBoard');
            board.innerHTML = '';
            
            puzzle.forEach((value, index) => {
                const piece = document.createElement('div');
                piece.className = value === 0 ? 'puzzle-piece empty' : 'puzzle-piece';
                piece.textContent = value === 0 ? '' : value;
                piece.onclick = () => movePiece(index);
                board.appendChild(piece);
            });
        }
        
        function movePiece(index) {
            const emptyIndex = puzzle.indexOf(0);
            const row = Math.floor(index / 3);
            const col = index % 3;
            const emptyRow = Math.floor(emptyIndex / 3);
            const emptyCol = emptyIndex % 3;
            
            // Kiểm tra xem có thể di chuyển không (phải kề nhau)
            const canMove = (Math.abs(row - emptyRow) === 1 && col === emptyCol) ||
                           (Math.abs(col - emptyCol) === 1 && row === emptyRow);
            
            if (canMove) {
                // Hoán đổi vị trí
                [puzzle[index], puzzle[emptyIndex]] = [puzzle[emptyIndex], puzzle[index]];
                moves++;
                createBoard();
                checkWin();
            }
        }
        
        function shufflePuzzle() {
            // Xáo trộn bằng cách thực hiện nhiều lần di chuyển hợp lệ
            for (let i = 0; i < 1000; i++) {
                const emptyIndex = puzzle.indexOf(0);
                const possibleMoves = [];
                
                // Tìm các nước đi hợp lệ
                const row = Math.floor(emptyIndex / 3);
                const col = emptyIndex % 3;
                
                if (row > 0) possibleMoves.push(emptyIndex - 3); // Lên
                if (row < 2) possibleMoves.push(emptyIndex + 3); // Xuống
                if (col > 0) possibleMoves.push(emptyIndex - 1); // Trái
                if (col < 2) possibleMoves.push(emptyIndex + 1); // Phải
                
                // Chọn ngẫu nhiên một nước đi
                const randomMove = possibleMoves[Math.floor(Math.random() * possibleMoves.length)];
                [puzzle[emptyIndex], puzzle[randomMove]] = [puzzle[randomMove], puzzle[emptyIndex]];
            }
            
            moves = 0;
            createBoard();
            updateStatus('playing', 'Hãy xếp các số theo thứ tự từ 1 đến 8!');
        }
        
        function resetPuzzle() {
            puzzle = [1, 2, 3, 4, 5, 6, 7, 8, 0];
            moves = 0;
            createBoard();
            updateStatus('playing', 'Puzzle đã được làm mới!');
        }
        
        function checkWin() {
            const winCondition = [1, 2, 3, 4, 5, 6, 7, 8, 0];
            const isWon = puzzle.every((value, index) => value === winCondition[index]);
            
            if (isWon) {
                updateStatus('win', \`🎉 Chúc mừng! Bạn đã hoàn thành trong \${moves} nước đi!\`);
            }
        }
        
        function updateStatus(type, message) {
            const status = document.getElementById('status');
            status.className = \`status \${type}\`;
            status.textContent = message;
        }
        
        // Khởi tạo game
        createBoard();
        shufflePuzzle();
    </script>
</body>
</html>
  `);
});

app.listen(port, () => {
  console.log(`🎮 Trò chơi xếp hình đang chạy tại http://localhost:${port}`);
  console.log('📝 Để chạy game:');
  console.log('   1. Lưu code này vào file server.js');
  console.log('   2. Chạy: npm install express');
  console.log('   3. Chạy: node server.js');
  console.log('   4. Mở trình duyệt và truy cập http://localhost:3000');
});