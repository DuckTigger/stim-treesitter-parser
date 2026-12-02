// Tree-sitter grammar for Stim circuits
module.exports = grammar({
  name: 'stim',
  extras: $ => [/\s/, $.comment],
  rules: {
    source_file: $ => repeat($._statement),
    _statement: $ => choice(
      $.measurement_instruction,
      $.mpp_instruction,
      $.detector_instruction,
      $.observable_instruction,
      $.gate_instruction,
      $.noise_channel,
      $.qubit_coords,
      $.shift_coords,
      $.tick,
      $.repeat_block,
      $.standalone_record_ref,
      $.comment,
      $._newline,
    ),
    measurement_instruction: $ => seq(
      choice('M', 'MR', 'MRX', 'MRY', 'MRZ', 'MX', 'MY', 'MZ'),
      optional($.tag),
      optional($.coords),
      repeat1($.target)
    ),
    mpp_instruction: $ => seq(
      'MPP',
      optional($.tag),
      optional($.coords),
      repeat1($.mpp_target)
    ),
    mpp_target: $ => seq(
      $.pauli_target,
      repeat(seq('*', $.pauli_target))
    ),
    pauli_target: $ => /[XYZ]\d+/,
    detector_instruction: $ => prec.right(seq(
      'DETECTOR',
      optional($.tag),
      optional($.coords),
      repeat1($.record_ref)
    )),
    observable_instruction: $ => prec.right(seq(
      'OBSERVABLE_INCLUDE',
      optional($.tag),
      optional($.coords),
      repeat1($.record_ref)
    )),
    gate_instruction: $ => prec.right(seq(
      $.gate_name,
      optional($.tag),
      // record_ref allows classically controlled gates, e.g. CZ rec[-1] 5
      repeat1(choice($.target, $.record_ref))
    )),
    gate_name: $ => choice(
      'H', 'X', 'Y', 'Z', 'S', 'S_DAG',
      'SQRT_X', 'SQRT_X_DAG', 'SQRT_Y', 'SQRT_Y_DAG', 'SQRT_Z', 'SQRT_Z_DAG',
      'I', 'CX', 'CY', 'CZ', 'CNOT', 'SWAP', 'ISWAP', 'ISWAP_DAG',
      'XCX', 'XCY', 'XCZ', 'YCX', 'YCY', 'YCZ', 'ZCX', 'ZCY', 'ZCZ',
      'R', 'RX', 'RY', 'RZ',
      'MPAD',
    ),
    noise_channel: $ => prec.right(seq(
      $.noise_name,
      optional($.tag),
      optional($.coords),
      repeat1($.target),
    )),
    noise_name: $ => choice(
      'X_ERROR', 'Y_ERROR', 'Z_ERROR',
      'PAULI_CHANNEL_1', 'PAULI_CHANNEL_2',
      'DEPOLARIZE1', 'DEPOLARIZE2',
      'E', 'ELSE_CORRELATED_ERROR',
    ),
    qubit_coords: $ => seq(
      'QUBIT_COORDS',
      optional($.tag),
      $.coords,
      $.integer
    ),
    shift_coords: $ => seq(
      'SHIFT_COORDS',
      optional($.tag),
      $.coords
    ),
    tick: $ => seq('TICK', optional($.tag)),
    repeat_block: $ => seq(
      'REPEAT',
      optional($.tag),
      $.integer,
      '{',
      repeat($._statement),
      '}'
    ),
    target: $ => choice(
      $.integer,
      $.underscore,
      seq($.integer, ':', $.integer),
    ),
    record_ref: $ => seq(
      'rec[',
      choice($.integer, $.negative_integer),
      ']'
    ),
    standalone_record_ref: $ => seq(
      'rec[',
      choice($.integer, $.negative_integer),
      ']'
    ),
    coords: $ => seq(
      '(',
      $.number,
      repeat(seq(',', $.number)),
      ')'
    ),
    // Stim instruction tag, e.g. DETECTOR[boundary_A_Z_xmax]. Must follow the
    // instruction name with no whitespace; contents are arbitrary text up to ']'.
    tag: $ => token.immediate(seq('[', /[^\]\r\n]*/, ']')),
    integer: $ => /\d+/,
    negative_integer: $ => /-\d+/,
    number: $ => choice(
      /\d+/, /-\d+/, /\d+\.\d*/, /-\d+\.\d*/, /\d*\.\d+/, /-\d*\.\d+/,
    ),
    underscore: $ => '_',
    comment: $ => /#.*/,
    _newline: $ => '\n',
  }
});
