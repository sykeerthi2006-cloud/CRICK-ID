# Dataset
Put images in `dataset/raw/<Player_Name>/` (e.g. `Virat_Kohli`). Folder names define the classes. Use 50+ varied photos per player (minimum 10 usable).

Leads found by web search (contents and licences NOT verified; check each before use):
- https://huggingface.co/datasets/JagadeeshAi/face (lists Virat Kohli and MS Dhoni among others)
- https://huggingface.co/datasets/Fizza/cricketers
- https://universe.roboflow.com/yuvakali/cricket-ctxho

Also search "Indian cricketer face" on https://www.kaggle.com/datasets and https://datasetsearch.research.google.com. Download manually, extract, and copy each player's images into its folder.

Splitting is by image after near-duplicate removal. Photos from the same match can still fall in different splits, which inflates accuracy; keep a separate set of new photos for a fair test.
