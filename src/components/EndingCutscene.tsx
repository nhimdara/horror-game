import React from 'react';
import { motion } from 'motion/react';
import { EndingType } from '../types';
import { Sparkles, Skull, Key, RotateCcw, Home } from 'lucide-react';

interface EndingCutsceneProps {
  endingType: EndingType;
  onRestart: () => void;
  onReturnToMenu: () => void;
}

export const EndingCutscene: React.FC<EndingCutsceneProps> = ({
  endingType,
  onRestart,
  onReturnToMenu,
}) => {
  const endingData = {
    ESCAPE: {
      title: 'Ending A — The Haunting Escape',
      titleKhmer: 'ការបញ្ចប់ ទី ១ ៖ ការរត់គេចដែលមិនចេះចប់',
      tag: 'ESCAPE ENDING',
      tagColor: 'bg-[#24170e] text-[#ff8040] border-[#ff4e00]/50',
      icon: <Key className="w-8 h-8 text-[#ff4e00]" />,
      storyText: [
        'Dara sprinted frantically through the misty rice fields and fled the village into the dark highway.',
        'Catching his breath on the road, he felt a cold vibration in his jacket pocket.',
        'A new text message arrived on his screen:',
        '"Brother... where are you? Why did you leave me at the pagoda?"',
        'It was sent from Sreyneang\'s number. Just now.',
      ],
      storyTextKhmer: [
        'ដារ៉ាបានរត់គេចយ៉ាងត្រហេបត្រហបកាត់វាលស្រែអ័ព្ទ ចេញទៅកាន់ផ្លូវជាតិដ៏ងងឹត។',
        'ខណៈពេលកំពុងដកដង្ហើមធូរស្រាល ស្រាប់តែទូរស័ព្ទក្នុងហោប៉ៅញ័រយ៉ាងត្រជាក់។',
        'សារថ្មីមួយបានលោតឡើងលើអេក្រង់ ៖',
        '"បងប្រុស... តើបងនៅឯណា? ហេតុអ្វីបានជាបងទុកប្អូនចោលនៅវត្តចាស់?"',
        'សារនោះផ្ញើចេញពីលេខទូរស័ព្ទរបស់ស្រីនាង... ទើបតែប៉ុន្មានវិនាទីមុន។',
      ],
    },
    SAVE_SREYNEANG: {
      title: 'Ending B — Salvation of the Pagoda',
      titleKhmer: 'ការបញ្ចប់ ទី ២ ៖ សង្គ្រោះស្រីនាង និងរំដោះបណ្តាសា',
      tag: 'TRUE GOOD ENDING',
      tagColor: 'bg-[#24170e] text-[#ffaa00] border-[#ffaa00]/60',
      icon: <Sparkles className="w-8 h-8 text-[#ffaa00]" />,
      storyText: [
        'As the three sacred Angkorian seals aligned with the offerings, radiant golden light filled the subterranean chamber.',
        'Neang Srey placed her palms together in a respectful Sampeah, her sorrowful gaze finally peaceful, before dissolving into white lotus petals.',
        'From the shadows behind the ancient Buddha, footsteps echoed.',
        'Sreyneang stepped forward, tears streaming down her face:',
        '"Brother... you came back for me."',
      ],
      storyTextKhmer: [
        'នៅពេលដែលត្រាសក្ការៈទាំង ៣ ត្រូវបានតម្រឹមជាមួយតង្វាយ ពន្លឺពណ៌មាសដ៏បរិសុទ្ធបានបំភ្លឺបន្ទប់ក្រោមដីទាំងមូល។',
        'នាងស្រីបានលើកដៃសំពះយ៉ាងទន់ភ្លន់ ទឹកមុខសោកសៅបានប្រែជាស្ងប់សុខ មុនពេលរលាយបាត់ទៅជាស្រទាប់ផ្កាឈូកស។',
        'ពីក្រោយស្រមោលព្រះពុទ្ធបដិមា សំឡេងជំហានជើងបានបន្លឺឡើង។',
        'ស្រីនាងបានដើរចេញមកទាំងទឹកភ្នែក ៖',
        '"បងប្រុស... បងពិតជាបានត្រឡប់មកជួយប្អូនមែន។"',
      ],
    },
    TRAPPED_SPIRIT: {
      title: 'Ending C — Bound by the Shadows',
      titleKhmer: 'ការបញ្ចប់ ទី ៣ ៖ ក្លាយជាព្រលឹងចាំវត្តជំនួស',
      tag: 'TRAGIC CURSED ENDING',
      tagColor: 'bg-[#24100c] text-[#ff8040] border-[#c92a2a]/60',
      icon: <Skull className="w-8 h-8 text-[#ff4e00]" />,
      storyText: [
        'The ancient stone hatch slammed shut above, sealing Dara inside the dark underground tomb.',
        'Years passed in timeless silence.',
        'Years later, another young traveler entered the abandoned Cambodian village, flashlight flickering.',
        'And watching silently from the shadows of the bell tower...',
        'Was Dara.',
      ],
      storyTextKhmer: [
        'ទ្វារថ្មបុរាណបានបិទផ្ទាំងគាំងយ៉ាងខ្លាំងពីខាងលើ ឃុំឃាំងដារ៉ាក្នុងបន្ទប់ងងឹតស្លុប។',
        'ពេលវេលាជាច្រើនឆ្នាំបានកន្លងផុតទៅក្នុងភាពស្ងាត់ជ្រងំ។',
        'ជាច្រើនឆ្នាំក្រោយមក អ្នកដំណើរថ្មីម្នាក់បានមកដល់ភូមិដាច់ស្រយាលនេះ ជាមួយពិលដែលភ្លឹបភ្លែតៗ។',
        'ហើយអ្នកដែលកំពុងលបមើលពីស្រមោលប៉មជួងវត្ត... គឺ ដារ៉ា។',
      ],
    },
  }[endingType];

  return (
    <div id="ending-cutscene-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-black/95 backdrop-blur-lg">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8 }}
        className="w-full max-w-3xl bg-[#0e0c0a] border border-[#2e251c] rounded-3xl p-8 sm:p-12 shadow-2xl space-y-8 text-center"
      >
        {/* Icon & Ending Tag */}
        <div className="flex flex-col items-center justify-center space-y-3">
          <div className="p-4 rounded-2xl bg-[#14110d] border border-[#2e251c] shadow-xl">
            {endingData.icon}
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${endingData.tagColor}`}>
            {endingData.tag}
          </span>
        </div>

        {/* Title */}
        <div className="space-y-1">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#E5E1D8] font-cinzel">
            {endingData.title}
          </h2>
          <p className="text-sm sm:text-base text-[#ff8040] font-khmer">
            {endingData.titleKhmer}
          </p>
        </div>

        {/* Story Paragraphs */}
        <div className="space-y-4 max-w-2xl mx-auto py-2">
          {endingData.storyText.map((paragraph, idx) => (
            <motion.p
              key={idx}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + idx * 0.2 }}
              className="text-sm sm:text-base text-[#E5E1D8] leading-relaxed font-serif-display"
            >
              {paragraph}
            </motion.p>
          ))}

          {/* Khmer Translation Paragraphs */}
          <div className="pt-4 border-t border-[#2e251c] space-y-2">
            {endingData.storyTextKhmer.map((khText, idx) => (
              <p key={idx} className="text-xs sm:text-sm text-[#A89F91] font-khmer leading-relaxed">
                {khText}
              </p>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          <button
            onClick={onRestart}
            className="flex items-center gap-2 px-6 py-3 bg-[#ff4e00] hover:bg-[#ff6622] text-[#050403] font-bold rounded-2xl text-xs transition shadow-xl shadow-[#ff4e00]/25 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Play Again / Replay Story</span>
          </button>

          <button
            onClick={onReturnToMenu}
            className="flex items-center gap-2 px-6 py-3 bg-[#14110d] hover:bg-[#1f1a14] text-[#E5E1D8] border border-[#2e251c] hover:border-[#ff4e00]/50 rounded-2xl text-xs font-semibold transition cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>Main Menu</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
