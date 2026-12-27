--[[
=======================================================================
  HussClient                                            (LocalScript)
  Where it goes:  StarterPlayer > StarterPlayerScripts > HussClient
=======================================================================
  Press P to play the cutscene, R to reset it (as many takes as you
  like). Number keys 1-9 switch to Timelines > Part1..Part9.
  Settings are in ReplicatedStorage > HussCutscene > Config.
--]]

local CONFIG = {
	LoadingText = "Loading the actors...",
}

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local StarterGui = game:GetService("StarterGui")
local TextChatService = game:GetService("TextChatService")
local UserInputService = game:GetService("UserInputService")

local Cutscene = ReplicatedStorage:WaitForChild("HussCutscene")
local Config = require(Cutscene:WaitForChild("Config"))
local Director = require(Cutscene:WaitForChild("Director"))

local player = Players.LocalPlayer

-----------------------------------------------------------------------
-- hide Roblox's own interface (chat, player list, backpack, top bar)
-----------------------------------------------------------------------
local function hideCoreGui()
	pcall(function()
		StarterGui:SetCoreGuiEnabled(Enum.CoreGuiType.All, false)
	end)
	pcall(function()
		for _, className in ipairs({ "ChatWindowConfiguration", "ChatInputBarConfiguration", "ChannelTabsConfiguration", "BubbleChatConfiguration" }) do
			local c = TextChatService:FindFirstChild(className)
			if c then
				(c :: any).Enabled = false
			end
		end
	end)
	task.spawn(function()
		for _ = 1, 40 do
			local ok = pcall(function()
				StarterGui:SetCore("TopbarEnabled", false)
			end)
			if ok then
				break
			end
			task.wait(0.25)
		end
	end)
end

if Config.HideCoreGui then
	hideCoreGui()
end

-----------------------------------------------------------------------
-- start-up
-----------------------------------------------------------------------
local director = Director.new(player)
director.ui:setHint(CONFIG.LoadingText)

local actorsFolder = ReplicatedStorage:WaitForChild("HussActors")
while not actorsFolder:GetAttribute("Ready") do
	task.wait(0.2)
end
local town = workspace:WaitForChild("HussTown", 30)
if town then
	while not town:GetAttribute("Ready") do
		task.wait(0.2)
	end
end
task.wait(0.5) -- let the avatar meshes stream in

director.ui:setHint(nil)
if not director:load(Config.Timeline) then
	director:load("Part1")
end
director:prepare()

-----------------------------------------------------------------------
-- keys
-----------------------------------------------------------------------
local partKeys = {
	[Enum.KeyCode.One] = 1,
	[Enum.KeyCode.Two] = 2,
	[Enum.KeyCode.Three] = 3,
	[Enum.KeyCode.Four] = 4,
	[Enum.KeyCode.Five] = 5,
	[Enum.KeyCode.Six] = 6,
	[Enum.KeyCode.Seven] = 7,
	[Enum.KeyCode.Eight] = 8,
	[Enum.KeyCode.Nine] = 9,
}

UserInputService.InputBegan:Connect(function(input, processed)
	if processed then
		return
	end
	if input.KeyCode == Config.PlayKey then
		director:play()
	elseif input.KeyCode == Config.ResetKey then
		director:reset()
	elseif Config.PartKeys and partKeys[input.KeyCode] then
		if director:load("Part" .. partKeys[input.KeyCode]) then
			director:reset()
		end
	end
end)
